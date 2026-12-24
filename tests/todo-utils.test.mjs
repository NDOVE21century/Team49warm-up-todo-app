import assert from "node:assert/strict";
import test from "node:test";
import { isOverdue, moveItem } from "../lib/todo-utils.mjs";

test("overdue state applies only to unfinished items due before today", () => {
  assert.equal(isOverdue("2026-12-23", false, "2026-12-24"), true);
  assert.equal(isOverdue("2026-12-24", false, "2026-12-24"), false);
  assert.equal(isOverdue("2026-12-25", false, "2026-12-24"), false);
  assert.equal(isOverdue("2026-12-23", true, "2026-12-24"), false);
  assert.equal(isOverdue(null, false, "2026-12-24"), false);
});

test("moving an item before another item preserves the other item order", () => {
  const items = [{ id: "one" }, { id: "two" }, { id: "three" }];
  assert.deepEqual(moveItem(items, "three", "one"), [
    { id: "three" },
    { id: "one" },
    { id: "two" },
  ]);
  assert.deepEqual(items.map((item) => item.id), ["one", "two", "three"]);
  assert.equal(moveItem(items, "unknown", "one"), items);
});
