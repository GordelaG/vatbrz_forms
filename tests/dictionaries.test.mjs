import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ptBr = JSON.parse(
  fs.readFileSync(path.join(rootDir, "src/dictionaries/pt-br.json"), "utf8"),
);
const en = JSON.parse(
  fs.readFileSync(path.join(rootDir, "src/dictionaries/en.json"), "utf8"),
);

function assertMatchingShape(a, b, trail = "") {
  assert.equal(typeof a, typeof b, `Type mismatch at ${trail || "root"}`);
  if (Array.isArray(a) || Array.isArray(b)) {
    assert.ok(Array.isArray(a) && Array.isArray(b), `Array mismatch at ${trail}`);
    assert.equal(
      a.length,
      b.length,
      `Array length mismatch at ${trail}: pt-br=${a.length} en=${b.length}`,
    );
    for (let i = 0; i < a.length; i++) {
      assertMatchingShape(a[i], b[i], `${trail}[${i}]`);
    }
    return;
  }
  if (a && typeof a === "object") {
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();
    assert.deepEqual(keysA, keysB, `Key mismatch at ${trail || "root"}`);
    for (const key of keysA) {
      assertMatchingShape(a[key], b[key], trail ? `${trail}.${key}` : key);
    }
    return;
  }
  if (typeof a === "string") {
    assert.ok(a.trim().length > 0, `Empty string in pt-br.json at ${trail}`);
    assert.ok(b.trim().length > 0, `Empty string in en.json at ${trail}`);
  }
}

test("pt-br.json and en.json share the exact same key structure with no empty values", () => {
  assertMatchingShape(ptBr, en);
});
