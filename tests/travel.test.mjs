import test from "node:test";
import assert from "node:assert/strict";
import { getNextDay, getShanghaiDay, isValidRate, getPlaceShareUrl } from "../lib/travel.ts";
import { filterPlaces } from "../lib/utils.ts";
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

test("all listed places have unique identifiers and a Chinese address", () => {
  assert.equal(new Set(places.map((place) => place.id)).size, places.length);
  assert.ok(places.every((place) => place.nameKo && place.nameZh && place.addressZh?.trim()));
});
