import assert from "node:assert/strict";
import { test } from "node:test";
import { addReport, InvalidReport, recentReports } from "../src/conditions.js";

test("reports come back newest first", () => {
  addReport("t1", { surface: "dry" }, new Date("2026-05-01"));
  addReport("t1", { surface: "muddy", note: "Wet past the bridge" }, new Date("2026-05-02"));
  assert.deepEqual(
    recentReports("t1").map((r) => r.surface),
    ["muddy", "dry"],
  );
});

test("an unknown surface is refused", () => {
  assert.throws(() => addReport("t1", { surface: "lava" }), InvalidReport);
});
