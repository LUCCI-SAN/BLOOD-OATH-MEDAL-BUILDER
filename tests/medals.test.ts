import assert from "node:assert";
import { test } from "node:test";
import { getMedal, parseMedals, saveMedals, searchMedals, sharedTags } from "../src/data/medals";

test("import, search and shared tags", () => {
  const medals = parseMedals([
    { id: 1, name_en: "A 100%", tags: ["x", "y"] },
    { id: 2, name_en: "B", name_ar: "ب", tags: ["x"] },
  ]);
  saveMedals(medals);
  assert.equal(searchMedals("%").length, 1);
  assert.equal(searchMedals("ب")[0].id, "2");
  assert.equal(getMedal("1")?.nameEn, "A 100%");
  assert.deepEqual(sharedTags(medals), [["x", 2]]);
  assert.throws(() => parseMedals([]));
});
