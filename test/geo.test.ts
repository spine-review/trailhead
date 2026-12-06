import assert from "node:assert/strict";
import { test } from "node:test";
import { distanceKm, pathLengthKm, roundKm } from "../src/geo.js";

test("a degree of latitude is about 111 km", () => {
  assert.equal(Math.round(distanceKm({ lat: 0, lon: 0 }, { lat: 1, lon: 0 })), 111);
});

test("a path's length is the sum of its legs", () => {
  const path = [
    { lat: 0, lon: 0 },
    { lat: 1, lon: 0 },
    { lat: 2, lon: 0 },
  ];
  assert.equal(Math.round(pathLengthKm(path)), 222);
});

test("distances round to one decimal place", () => {
  assert.equal(roundKm(4.26), 4.3);
});
