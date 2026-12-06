import assert from "node:assert/strict";
import { test } from "node:test";
import { distanceKm, elevationGainM, pathLengthKm, roundKm } from "../src/geo.js";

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

test("gain counts rises and ignores descents", () => {
  const path = [100, 150, 120, 180].map((ele) => ({ lat: 0, lon: 0, ele }));
  assert.equal(elevationGainM(path), 110);
});

test("gain skips GPS jitter and points without elevation", () => {
  const path = [
    { lat: 0, lon: 0, ele: 100 },
    { lat: 0, lon: 0, ele: 101 },
    { lat: 0, lon: 0 },
    { lat: 0, lon: 0, ele: 102 },
    { lat: 0, lon: 0, ele: 110 },
  ];
  assert.equal(elevationGainM(path), 10);
});
