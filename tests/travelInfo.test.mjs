import assert from "node:assert/strict";
import { test } from "node:test";
import { INFO_TTL, isFresh, newest, parseRate, parseWeather } from "../lib/travelInfo.ts";

const weather = {
  current: { temperature_2m: 7.6, weathercode: 2 },
  daily: { temperature_2m_max: [11.2, 12], temperature_2m_min: [3.4, 4], weathercode: [2, 61] },
};

test("weather and exchange responses are validated", () => {
  assert.deepEqual(parseWeather(weather), { temp: 8, code: 2, todayMax: 11, todayMin: 3, tomorrowCode: 61, tomorrowMax: 12, tomorrowMin: 4 });
  for (const bad of [null, {}, { ...weather, current: {} }, { ...weather, daily: { ...weather.daily, weathercode: [2] } }]) {
    assert.throws(() => parseWeather(bad));
  }
  assert.equal(parseRate({ rates: { KRW: 205.4 } }), 205.4);
  for (const bad of [null, {}, { rates: { KRW: 0 } }, { rates: { KRW: "205" } }]) assert.throws(() => parseRate(bad));
});

test("the most recent value wins and expires after the TTL", () => {
  const server = { rate: 1, cachedAt: 100 };
  const device = { rate: 2, cachedAt: 200 };
  assert.equal(newest(server, null, device, undefined), device);
  assert.equal(newest(null, undefined), null);
  assert.equal(isFresh(server, 100 + INFO_TTL - 1), true);
  assert.equal(isFresh(server, 100 + INFO_TTL), false);
  assert.equal(isFresh(device, 100), false);
});
