import test from "node:test";
import assert from "node:assert/strict";
import { getNextDay, getShanghaiDay, isValidRate, getPlaceShareUrl, getTossPlaceId, resolveSharedPlace } from "../lib/travel.ts";
import { filterPlaces, sortByPopularity } from "../lib/utils.ts";
import { getAmapUrl } from "../lib/amap.ts";
import { readSavedPlaceIds, updateSavedPlaceIds } from "../lib/savedPlaces.ts";
import { places } from "../data/places.ts";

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
  const ids = readSavedPlaceIds('["l1","h1","l1",null,12,""]');
  assert.deepEqual(ids, ["l1", "h1"]);
  assert.deepEqual(readSavedPlaceIds("{ malformed"), []);
  assert.deepEqual(readSavedPlaceIds(null), []);
  assert.deepEqual(updateSavedPlaceIds(ids, "h1", true), ["l1", "h1"]);
  assert.deepEqual(updateSavedPlaceIds(ids, "r1", true), ["r1", "l1", "h1"]);
  assert.deepEqual(updateSavedPlaceIds(ids, "l1", false), ["h1"]);
});
