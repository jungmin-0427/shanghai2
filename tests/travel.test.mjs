import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getNextDay, getShanghaiDay, isValidRate, getPlaceShareUrl, getTossPlaceId, resolveSharedPlace, getRouteOgImage, getRouteShareUrl, getTossSharedEntryPath } from "../lib/travel.ts";
import { filterPlaces, sortByPopularity } from "../lib/utils.ts";
import { getAmapUrl } from "../lib/amap.ts";
import { readSavedPlaces, updateSavedPlaceIds, changeSavedPlace, changePinnedHotel, getSavedPlaceShortcut, isSharedPlaceReused } from "../lib/savedPlaces.ts";
import { wrapAddressText } from "../lib/addressImage.ts";
import { places } from "../data/places.ts";
import { PLACE_CHECKED_ON, placeChecks } from "../data/placeChecks.ts";
import { walkingRoutes } from "../data/routes.ts";

test("Shanghai calendar uses the destination timezone near midnight", () => {
  assert.deepEqual(getShanghaiDay(new Date("2026-12-31T16:01:00Z")), { year: 2027, month: 1, day: 1 });
});

test("tomorrow rolls over months, leap days and years", () => {
  assert.deepEqual(getNextDay({ year: 2026, month: 12, day: 31 }), { year: 2027, month: 1, day: 1 });
  assert.deepEqual(getNextDay({ year: 2026, month: 2, day: 28 }), { year: 2026, month: 3, day: 1 });
  assert.deepEqual(getNextDay({ year: 2028, month: 2, day: 28 }), { year: 2028, month: 2, day: 29 });
});

test("area search includes restaurants without the area in their name", () => {
  const result = filterPlaces(places, { query: " 홍차오 ", category: "restaurant", area: "all" });
  assert.equal(result.length, 4);
  assert.ok(result.some((place) => place.nameKo === "백년용포"));
  assert.ok(result.every((place) => place.area === "홍차오" && place.category === "restaurant"));
});

test("Chinese address search and no-results queries work", () => {
  assert.ok(filterPlaces(places, { query: "中山东一路", category: "all", area: "all" }).some((place) => place.nameZh === "外滩"));
  assert.deepEqual(filterPlaces(places, { query: "no-such-place-123", category: "all", area: "all" }), []);
});

test("invalid rates cannot be used for conversion", () => {
  for (const rate of [undefined, null, "200", 0, -1, NaN, Infinity]) assert.equal(isValidRate(rate), false);
  assert.equal(isValidRate(198.41), true);
});

test("shared links use a public host and encode the place identifier", () => {
  const url = new URL(getPlaceShareUrl("l1&foo=bar"));
  assert.equal(url.origin, "https://shanghaikok.vercel.app");
  assert.equal(url.pathname, "/places");
  assert.equal(url.searchParams.get("place"), "l1&foo=bar");
  assert.equal(url.searchParams.has("foo"), false);
});

test("Toss share links target the mini-app and retain the place ID", () => {
  const id = "l1&foo=bar";
  const url = new URL(getPlaceShareUrl(id, true));
  assert.equal(url.protocol, "intoss:");
  assert.equal(url.hostname, "shanghaikok");
  assert.equal(url.pathname, "");
  assert.deepEqual([...url.searchParams], [["place", id]]);
  assert.equal(getTossPlaceId(url.toString()), id);
  assert.equal(getTossPlaceId("intoss-private://shanghaikok?_deploymentId=test&place=l1"), "l1");
  assert.equal(getTossPlaceId("intoss://another-app?place=l1"), null);
  assert.equal(getTossPlaceId(getPlaceShareUrl("l1")), null);
  assert.equal(getTossPlaceId("invalid URL"), null);
});

test("links shared from a private Toss test stay on the same test deployment", () => {
  const initialUrl = "intoss-private://shanghaikok?_deploymentId=test&host=web&place=old";
  const url = new URL(getPlaceShareUrl("r1", true, initialUrl));
  assert.equal(url.protocol, "intoss-private:");
  assert.deepEqual([...url.searchParams], [["_deploymentId", "test"], ["host", "web"], ["place", "r1"]]);
});

test("the pilot course opens directly from web, public Toss and private Toss links", () => {
  const routeIds = walkingRoutes.map(({ id }) => id);
  for (const id of routeIds) {
    const landingPath = `/routes/${id}?from=share`;
    assert.equal(getRouteShareUrl(id), `https://shanghaikok.vercel.app${landingPath}`);
    assert.equal(getTossSharedEntryPath(getRouteShareUrl(id, true), routeIds), landingPath);
    const privateUrl = getRouteShareUrl(id, true, "intoss-private://shanghaikok?_deploymentId=test&host=web&place=old");
    assert.equal(privateUrl, `intoss-private://shanghaikok?_deploymentId=test&host=web&route=${id}`);
    assert.equal(getTossSharedEntryPath(privateUrl, routeIds), landingPath);
    // 미리보기 이미지는 1200×600 PNG여야 해요.
    const png = readFileSync(new URL(`../public${new URL(getRouteOgImage(id)).pathname}`, import.meta.url));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 600]);
  }
  assert.ok(routeIds.includes("old-town-bund"), "the already shared course link must keep working");
  assert.equal(getTossSharedEntryPath("intoss://shanghaikok?route=unknown", routeIds), "/routes");
  assert.equal(getTossSharedEntryPath("intoss://another-app?route=old-town-bund", routeIds), null);
  assert.equal(getTossSharedEntryPath("intoss://shanghaikok?route=old-town-bund&place=r1%26extra", routeIds), "/places?place=r1%26extra");
});

test("shared place lookup distinguishes missing, blank and valid IDs from normal browsing", () => {
  assert.deepEqual(resolveSharedPlace(places, null), { status: "none" });
  for (const id of ["", "l9999", "l1&foo=bar"]) {
    assert.deepEqual(resolveSharedPlace(places, id), { status: "missing" });
  }
  const place = places.find(({ id }) => id === "l1");
  assert.ok(place);
  assert.deepEqual(resolveSharedPlace(places, "l1"), { status: "found", place });
});

test("top 20 places open distinct AMap POIs and request native handoff", () => {
  const popular = sortByPopularity(places).slice(0, 20);
  assert.equal(new Set(popular.map(({ amapPoiId }) => amapPoiId)).size, 20);
  for (const place of popular) {
    assert.match(place.amapPoiId ?? "", /^[A-Z0-9]{10}$/);
    const url = new URL(getAmapUrl(place, true));
    assert.equal(url.pathname, "/poidetail");
    assert.equal(url.searchParams.get("poiid"), place.amapPoiId);
    assert.equal(url.searchParams.get("callnative"), "1");
  }
});

test("all listed places have unique identifiers and a Chinese address", () => {
  assert.equal(new Set(places.map((place) => place.id)).size, places.length);
  assert.ok(places.every((place) => place.nameKo && place.nameZh && place.addressZh?.trim()));
});

test("existing share IDs keep their destinations when places are added or reordered", () => {
  const changedOrder = [{ id: "new-landmark", nameZh: "新景点" }, ...places.toReversed()];
  for (const [id, name] of [["l1", "外滩"], ["r1", "南翔馒头店(城隍庙店)"], ["h1", "和平饭店"]]) {
    const url = new URL(getPlaceShareUrl(id));
    const result = resolveSharedPlace(changedOrder, url.searchParams.get("place"));
    assert.equal(result.status, "found");
    assert.equal(result.place.nameZh, name);
  }
});

test("saved places keep most recently saved first and tolerate duplicate or malformed data", () => {
  const saved = readSavedPlaces('["l1","h1","l1",null,12,""]');
  assert.deepEqual(saved, { ids: ["l1", "h1"], pinnedHotelId: null });
  assert.deepEqual(readSavedPlaces("{ malformed").ids, []);
  assert.deepEqual(readSavedPlaces(null).ids, []);
  assert.deepEqual(updateSavedPlaceIds(saved.ids, "h1", true), ["l1", "h1"]);
  assert.deepEqual(updateSavedPlaceIds(saved.ids, "r1", true), ["r1", "l1", "h1"]);
  assert.deepEqual(updateSavedPlaceIds(saved.ids, "l1", false), ["h1"]);
});

test("the home shortcut prefers a pinned hotel and skips unavailable saved places", () => {
  const byId = new Map(places.map((place) => [place.id, place]));
  const saved = readSavedPlaces('["missing","l1","h1"]');
  assert.deepEqual(getSavedPlaceShortcut(saved, byId), { place: byId.get("l1"), pinned: false });
  assert.deepEqual(getSavedPlaceShortcut(changePinnedHotel(saved, "h1"), byId), { place: byId.get("h1"), pinned: true });
  assert.deepEqual(getSavedPlaceShortcut(changePinnedHotel(saved, "l1"), byId), { place: byId.get("l1"), pinned: false });
  assert.equal(getSavedPlaceShortcut(readSavedPlaces('["missing"]'), byId), null);
});

test("search ranks exact aliases above region matches and supports mixed terms", () => {
  const search = (query) => filterPlaces(places, { query, category: "all", area: "all" });
  for (const alias of ["신천지", "신텐디", "新天地", "Xintiandi"]) {
    assert.equal(search(alias)[0].id, "l7");
  }
  assert.deepEqual(search("예원 딤섬").map(({ id }) => id), ["r1"]);
  const cafes = search("OPS Coffee");
  assert.equal(cafes.length, 2);
  assert.equal(new Set(cafes.map(({ branch }) => branch)).size, 2);
  assert.equal(search("OPS 창러루")[0].branch, "창러루");
  assert.deepEqual(filterPlaces(places, { query: "예원 딤섬", category: "hotel", area: "all" }), []);
});

test("popular place checks cover the intended destinations and distinguish unconfirmed businesses", () => {
  const byId = new Map(places.map((place) => [place.id, place]));
  assert.match(PLACE_CHECKED_ON, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(Object.keys(placeChecks).length, 20);
  for (const [id, check] of Object.entries(placeChecks)) {
    assert.match(byId.get(id)?.amapPoiId ?? "", /^[A-Z0-9]{10}$/);
    assert.ok(check.note);
    if (check.source) assert.equal(new URL(check.source).protocol, "https:");
  }
  assert.equal(placeChecks.r2.status, "check");
  assert.equal(byId.get("l7").amapPoiId, "B00155KUM0");
  assert.match(byId.get("l7").addressZh, /太仓路181弄/);
});

test("each walking route has unique, mapped destinations and a sourced walk estimate", () => {
  assert.equal(walkingRoutes.length, 3);
  const byId = new Map(places.map((place) => [place.id, place]));
  for (const route of walkingRoutes) {
    assert.equal(new Set(route.stops.map(({ placeId }) => placeId)).size, route.stops.length);
    assert.ok(route.sources.length > 0);
    for (const [index, stop] of route.stops.entries()) {
      assert.ok(byId.get(stop.placeId)?.amapPoiId);
      assert.equal(Boolean(stop.walkFromPrevious), index > 0);
    }
  }
});

test("pinning replaces the previous hotel and removing the pinned hotel clears the pin", () => {
  let state = readSavedPlaces('["h1","h2","l1"]');
  state = changePinnedHotel(state, "h1");
  state = changePinnedHotel(state, "h2");
  assert.deepEqual(readSavedPlaces(JSON.stringify(state)), { ids: ["h1", "h2", "l1"], pinnedHotelId: "h2" });
  assert.equal(changeSavedPlace(state, "h1", false).pinnedHotelId, "h2");
  assert.deepEqual(changeSavedPlace(state, "h2", false), { ids: ["h1", "l1"], pinnedHotelId: null, hasSavedBefore: true });
  assert.equal(readSavedPlaces('{"ids":["h1"],"pinnedHotelId":"h2"}').pinnedHotelId, null);
  assert.throws(() => changePinnedHotel(state, "h3"));
});

test("shared-course reuse requires the same saved place on days 1 through 7", () => {
  const initial = readSavedPlaces('["l1"]');
  const saved = readSavedPlaces(JSON.stringify(changeSavedPlace(initial, "r1", true, 100)));
  assert.equal(isSharedPlaceReused(saved, "r1", 100), false);
  assert.equal(isSharedPlaceReused(saved, "r1", 101), true);
  assert.equal(isSharedPlaceReused(saved, "r1", 107), true);
  assert.equal(isSharedPlaceReused(saved, "r1", 108), false);
  assert.equal(isSharedPlaceReused(saved, "l1", 101), false);
  assert.equal(isSharedPlaceReused(changeSavedPlace(saved, "r1", true, 106), "r1", 108), false);
  const removed = changeSavedPlace(saved, "r1", false);
  assert.equal(removed.sharedSaveDays, undefined);
  assert.equal(isSharedPlaceReused(changeSavedPlace(removed, "r1", true), "r1", 101), false);
  assert.equal(changeSavedPlace(removed, "l1", false).hasSavedBefore, true);
});

test("Chinese address image wrapping preserves every character within the line width", () => {
  const text = "上海市浦东新区世纪大道100号上海环球金融中心";
  const lines = wrapAddressText(text, 8, (line) => [...line].length);
  assert.ok(lines.length > 1 && lines.every((line) => [...line].length <= 8));
  assert.equal(lines.join(""), text);
});
