import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exports = {};
const source = fs.readFileSync(
  path.join(rootDir, "src/lib/saved-identity.ts"),
  "utf8",
);
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  { exports },
);

const {
  SAVED_IDENTITY_KEY,
  loadSavedIdentity,
  saveIdentity,
  clearSavedIdentity,
} = exports;

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test("saved-identity saves, loads, trims, and clears locally in browser storage", () => {
  const storage = createMemoryStorage();
  assert.equal(loadSavedIdentity(storage), null);
  assert.equal(saveIdentity({ cid: "  ", name: "", email: "" }, storage), false);

  assert.equal(
    saveIdentity(
      { cid: " 1234567 ", name: " Piloto Teste ", email: " pilot@example.com " },
      storage,
    ),
    true,
  );
  assert.deepEqual({ ...loadSavedIdentity(storage) }, {
    cid: "1234567",
    name: "Piloto Teste",
    email: "pilot@example.com",
  });

  clearSavedIdentity(storage);
  assert.equal(storage.getItem(SAVED_IDENTITY_KEY), null);
  assert.equal(loadSavedIdentity(storage), null);
});

test("loadSavedIdentity handles corrupted JSON safely", () => {
  const storage = createMemoryStorage();
  storage.setItem(SAVED_IDENTITY_KEY, "{not valid json");
  assert.equal(loadSavedIdentity(storage), null);
});
