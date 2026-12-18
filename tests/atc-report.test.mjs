import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));

// Execute the actual TypeScript modules with an isolated, mocked transport.
// No test in this file can reach the Google Forms service.
function load(
  file,
  fetchMock = () => {
    throw new Error("Network disabled in tests");
  },
) {
  const exports = {};
  const filename = path.resolve(testDirectory, "..", file);
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
  }).outputText;
  vm.runInNewContext(
    code,
    {
      exports,
      Request,
      Response,
      URLSearchParams,
      AbortSignal,
      Date,
      fetch: fetchMock,
      require: (name) => {
        if (name.startsWith("@/")) {
          const target = "src/" + name.slice(2);
          if (target.endsWith(".json")) {
            return JSON.parse(
              fs.readFileSync(path.resolve(testDirectory, "..", target), "utf8"),
            );
          }
          return load(target + ".ts", fetchMock);
        }
        if (name.startsWith("./") || name.startsWith("../")) {
          const target = path.normalize(path.join(path.dirname(file), name));
          if (target.endsWith(".json")) {
            return JSON.parse(
              fs.readFileSync(path.resolve(testDirectory, "..", target), "utf8"),
            );
          }
          return load(target + ".ts", fetchMock);
        }
        throw new Error("Unexpected import: " + name);
      },
    },
    { filename },
  );
  return exports;
}

const sample = {
  cid: "1234567",
  name: "Membro de Teste",
  email: "test@example.com",
  controllerName: "",
  controllerCid: "",
  position: "sbgr_app",
  date: "2026-10-10",
  time: "23:59",
  rating: "Bom / Good",
  comments: "Relato fictício; teste local, sem transmissão.",
};

test("validates official CID limits, real dates, UTC time, position callsign and rating", () => {
  const { validateAtcReport } = load("src/lib/atc-report.ts");
  assert.equal(validateAtcReport(sample).valid, true);
  assert.equal(validateAtcReport(sample).data.position, "SBGR_APP");
  for (const fields of [
    { cid: "799999" },
    { cid: "3000001" },
    { controllerCid: "2100001" },
    { date: "2026-02-30" },
    { time: "24:00" },
    { rating: "five stars" },
    { comments: " " },
    { position: "Controle Rio" },
    { position: "_" },
    { position: "_TWR" },
  ]) {
    assert.equal(
      validateAtcReport({ ...sample, ...fields }).valid,
      false,
      JSON.stringify(fields),
    );
  }
  assert.equal(
    validateAtcReport({
      ...sample,
      position: "SBGR_N_APP",
      date: "2024-02-29",
      controllerCid: "2100000",
    }).valid,
    true,
  );
});

test("maps every field to the authorised form, including UTC components", () => {
  const { toGoogleForm } = load("src/lib/atc-report-delivery.ts");
  assert.deepEqual(
    Object.fromEntries(toGoogleForm({ ...sample, position: "SBGR_APP" })),
    {
      fvv: "1",
      pageHistory: "0,1",
      "entry.1781118946": "1234567",
      "entry.420586714": sample.name,
      "entry.1326481568": sample.email,
      "entry.1304941585": "",
      "entry.258151617": "",
      "entry.641875680": "SBGR_APP",
      "entry.158787368_year": "2026",
      "entry.158787368_month": "10",
      "entry.158787368_day": "10",
      "entry.1751532403_hour": "23",
      "entry.1751532403_minute": "59",
      "entry.548207857": "Bom / Good",
      "entry.1270383311": sample.comments,
    },
  );
});

test("submits once directly to Google Forms in no-cors mode and never retries on network error", async () => {
  const calls = [];
  const { submitAtcReport, ATC_REPORT_ENDPOINT } = load(
    "src/lib/atc-report-delivery.ts",
  );
  const receipt = await submitAtcReport(
    { ...sample, position: "SBGR_APP" },
    async (url, options) => {
      calls.push({ url, options });
      return new Response(null, { status: 200 });
    },
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, ATC_REPORT_ENDPOINT);
  assert.equal(calls[0].options.method, "POST");
  assert.equal(calls[0].options.mode, "no-cors");
  assert.equal(calls[0].options.cache, "no-store");
  assert.equal(calls[0].options.body.get("fvv"), "1");
  assert.equal(calls[0].options.body.get("pageHistory"), "0,1");
  assert.equal(calls[0].options.body.get("entry.641875680"), "SBGR_APP");
  assert.equal(Number.isNaN(Date.parse(receipt.sentAt)), false);

  let failedCalls = 0;
  await assert.rejects(
    () =>
      submitAtcReport({ ...sample, position: "SBGR_APP" }, async () => {
        failedCalls++;
        throw new Error("offline");
      }),
    /offline/,
  );
  assert.equal(failedCalls, 1);
});
