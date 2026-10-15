import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import * as numbers from "../src/lib/certificate-number.ts";
import { banglaMoneyWords } from "../src/lib/bangla-money-words.ts";

test("certificate formatters handle null and invalid historical numbers without inventing zero", () => {
  for (const value of [null, undefined, NaN, Infinity, -Infinity, "", "5"]) {
    assert.equal(numbers.formatCertificateNumber(value), "—");
    assert.equal(numbers.formatCertificateMoney(value), "—");
    assert.equal(numbers.isCertificateNumber(value), false);
  }
  assert.equal(numbers.formatCertificateNumber(0), "০");
  assert.equal(numbers.formatCertificateNumber(5.5), "৫.৫");
  assert.equal(numbers.formatCertificateMoney(834.78), "৮৩৪.৭৮");
});

test("saved certificate renders null tax rates and amounts; genuine zero rates remain visible", () => {
  const code = ts.transpileModule(readFileSync(new URL("../src/app/share/tds-certificate/automatic-certificate.tsx", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const dependencies = {
    "@/lib/bangla-money-words": { banglaMoneyWords },
    react: React, "react/jsx-runtime": jsxRuntime,
    "next/link": { default: ({ children }) => children },
    "@/components/ui/button": { Button: ({ children }) => children },
    "@/lib/certificate-number": numbers,
  };
  const exports = {};
  vm.runInNewContext(code, { exports, require: name => { assert.ok(dependencies[name], name); return dependencies[name]; }, Date, Intl });
  const doc = { documentNumber: "TDS/2026-27/000001", issueDate: "2026-10-11", companySnapshot: {}, tdsRecipients: [{ supplierId: "s1", name: "Saved supplier", total: null, items: [{ sourceRecordId: "r1", sourceStatus: "finalized", taxRate: null, amount: null, section: "90(1)" }] }] };
  const html = renderToStaticMarkup(React.createElement(exports.default, { doc, id: "test" }));
  assert.ok(html.includes("Saved supplier"));
  assert.ok(html.includes("90(1)"));
  assert.ok(!html.includes("করহার:"));
  doc.tdsRecipients[0].items[0].taxRate = 0;
  const zeroHtml = renderToStaticMarkup(React.createElement(exports.default, { doc, id: "test" }));
  assert.ok(zeroHtml.includes("করহার:"));
  assert.ok(zeroHtml.includes("০"));
});
