import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exports = {};
const source = fs.readFileSync(
  path.join(rootDir, "src/lib/geo-locale.ts"),
  "utf8",
);
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  {
    exports,
    URLSearchParams,
    Set,
    Intl,
    AbortController,
    setTimeout,
    clearTimeout,
  },
);

const {
  parseQueryLang,
  langFromCountryCode,
  detectLocaleFallback,
  detectVisitorLang,
} = exports;

test("langFromCountryCode maps BR to pt-br and any other ISO country to en", () => {
  assert.equal(langFromCountryCode("BR"), "pt-br");
  assert.equal(langFromCountryCode(" br "), "pt-br");
  assert.equal(langFromCountryCode("US"), "en");
  assert.equal(langFromCountryCode("PT"), "en");
  assert.equal(langFromCountryCode("invalid"), null);
});

test("parseQueryLang supports explicit lang query overrides", () => {
  assert.equal(parseQueryLang("?lang=pt-br"), "pt-br");
  assert.equal(parseQueryLang("?lang=pt"), "pt-br");
  assert.equal(parseQueryLang("?lang=EN"), "en");
  assert.equal(parseQueryLang("?utm_source=ig"), null);
});

test("detectLocaleFallback detects Brazilian timezones and treats abroad as en", () => {
  assert.equal(
    detectLocaleFallback({ timeZone: "America/Sao_Paulo", languages: ["en-US"] }),
    "pt-br",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "Europe/Lisbon", languages: ["pt-PT"] }),
    "en",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "UTC", languages: ["pt-BR", "en-US"] }),
    "pt-br",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "UTC", languages: ["pt-PT", "en"] }),
    "en",
  );
});

test("detectVisitorLang uses GeoIP country first and falls back cleanly on network errors", async () => {
  const brFetch = async () => ({
    ok: true,
    json: async () => ({ country: "BR" }),
  });
  assert.equal(
    await detectVisitorLang({
      fetchImpl: brFetch,
      timeZone: "America/New_York",
      languages: ["en-US"],
    }),
    "pt-br",
  );

  const usFetch = async () => ({
    ok: true,
    json: async () => ({ country: "US" }),
  });
  assert.equal(
    await detectVisitorLang({
      fetchImpl: usFetch,
      timeZone: "America/Sao_Paulo",
      languages: ["pt-BR"],
    }),
    "en",
  );

  const failingFetch = async () => {
    throw new Error("offline");
  };
  assert.equal(
    await detectVisitorLang({
      fetchImpl: failingFetch,
      timeZone: "America/Fortaleza",
      languages: ["en-US"],
    }),
    "pt-br",
  );
});
