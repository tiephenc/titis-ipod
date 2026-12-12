import { test } from "node:test";
import assert from "node:assert/strict";
import { LIEN_DM } from "../src/telephone.js";

test("le petit téléphone mène aux DM Instagram de @tiephen_", () => {
  assert.equal(LIEN_DM, "https://ig.me/m/tiephen_");
});
