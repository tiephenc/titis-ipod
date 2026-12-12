import { test } from "node:test";
import assert from "node:assert/strict";
import { formatHorodatage, MODES } from "../src/camescope.js";

test("horodatage d'époque", () => {
  assert.equal(formatHorodatage(new Date(2026, 11, 12, 18, 42)), "DEC.12 2026  18:42");
  assert.equal(formatHorodatage(new Date(2026, 0, 5, 9, 7)), "JAN.05 2026  09:07");
});

test("deux modes : Instagram et TikTok", () => {
  assert.equal(MODES.camera.lien, "https://www.instagram.com/flashedbytiti");
  assert.equal(MODES.play.lien, "https://www.tiktok.com/@tiephen_");
});
