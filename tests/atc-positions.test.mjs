import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rawPositions = JSON.parse(
  fs.readFileSync(path.join(rootDir, "atc-positions.json"), "utf8"),
);

const exports = {};
const source = fs.readFileSync(
  path.join(rootDir, "src/lib/atc-positions.ts"),
  "utf8",
);
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText,
  {
    exports,
    require: (id) => {
      if (id === "../../atc-positions.json") return rawPositions;
      throw new Error(`Unexpected require: ${id}`);
    },
  },
);

const { ATC_POSITIONS, searchAtcPositions } = exports;

test("atc-positions.json contains valid, unique Brazilian ATC positions without ATIS/TMU", () => {
  assert.ok(ATC_POSITIONS.length >= 250);
  const seen = new Set();
  for (const pos of ATC_POSITIONS) {
    assert.ok(
      /^(SB|SD|SI|SJ|SN|SS|SW)[A-Z0-9]{2}_[A-Z0-9_]+$/.test(pos.callsign),
      `Invalid callsign: ${pos.callsign}`,
    );
    assert.ok(!pos.callsign.endsWith("_ATIS"), `Unexpected ATIS: ${pos.callsign}`);
    assert.ok(!pos.callsign.endsWith("_TMU"), `Unexpected TMU: ${pos.callsign}`);
    assert.ok(!seen.has(pos.callsign), `Duplicate callsign: ${pos.callsign}`);
    seen.add(pos.callsign);
    assert.ok(pos.name.trim().length > 0, `Missing name for ${pos.callsign}`);
  }
});

test("searchAtcPositions matches by callsign prefix, substring, and accent-insensitive name", () => {
  assert.equal(searchAtcPositions("").length, 0);
  assert.equal(searchAtcPositions("   ").length, 0);

  const sbsp = searchAtcPositions("sbsp");
  assert.ok(sbsp.length > 0);
  assert.ok(sbsp.every((p) => p.callsign.startsWith("SBSP")));
  assert.ok(sbsp.some((p) => p.callsign === "SBSP_TWR"));

  const spByName = searchAtcPositions("São Paulo");
  assert.ok(spByName.some((p) => p.callsign === "SBSP_TWR" || p.callsign === "SBXP_APP"));

  const brasilia = searchAtcPositions("Brasília");
  assert.ok(brasilia.some((p) => p.callsign === "SBBS_CTR" || p.callsign === "SBBR_TWR"));

  assert.ok(searchAtcPositions("SB", 5).length <= 5);
});
