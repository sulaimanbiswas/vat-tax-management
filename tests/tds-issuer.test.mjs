import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as jsxRuntime from "react/jsx-runtime";
import { updateUserZodSchema } from "../src/modules/user/user.validation.ts";
import { isAllowedUploadKind } from "../src/modules/upload/upload.constants.ts";
import { banglaMoneyWords } from "../src/lib/bangla-money-words.ts";

test("user issuer fields survive validation and user uploads accept only signature/seal", () => {
  const data = { designation: "Officer", withholdingId: "WH-1", signatureUrl: "/api/uploads/user-assets/signature.png", sealUrl: "" };
  assert.deepEqual(updateUserZodSchema.parse(data), data);
  assert.equal(updateUserZodSchema.safeParse({ signatureUrl: "javascript:alert(1)" }).success, false);
  assert.equal(isAllowedUploadKind("user-assets", "authorized-signature"), true);
  assert.equal(isAllowedUploadKind("user-assets", "official-seal"), true);
  assert.equal(isAllowedUploadKind("user-assets", "company-logo"), false);
});

test("certificate footer uses its issuing user, never company officer or recipient", () => {
  const source = readFileSync(new URL("../src/app/share/tds-certificate/automatic-certificate.tsx", import.meta.url), "utf8");
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, {
    exports, Intl, Date,
    require(name) {
      if (name === "@/lib/bangla-money-words") return { banglaMoneyWords };
      if (name === "react") return React;
      if (name === "react/jsx-runtime") return { ...jsxRuntime, jsx: (type, props, key) => jsxRuntime.jsx(type, type === "style" ? { children: props.children } : props, key) };
      if (name === "next/link") return ({ children }) => React.createElement("a", null, children);
      if (name === "@/components/ui/button") return { Button: ({ children }) => React.createElement("button", null, children) };
      if (name === "@/lib/certificate-number") return { formatCertificateNumber: String, formatCertificateMoney: String, isCertificateNumber: value => typeof value === "number" };
      throw new Error(`Unexpected dependency ${name}`);
    },
  });
  const doc = {
    documentNumber: "TDS/001", issueDate: "2026-10-12",
    issuerSnapshot: { name: "Issuing User", designation: "User Officer", phone: "0123456789", email: "issuer@example.test", withholdingId: "WH-1", signatureUrl: "/user-signature.png", sealUrl: "/user-seal.png" },
    companySnapshot: { legalName: "Company", authorizedOfficer: { name: "Company Officer" }, signatureUrl: "/company-signature.png", sealUrl: "/company-seal.png" },
    tdsRecipients: [{ supplierId: "s1", name: "Recipient", items: [{ sourceRecordId: "r1", sourceStatus: "finalized", createdAt: "2026-10-10", amount: 50 }], total: 50 }],
  };
  const render = () => renderToStaticMarkup(React.createElement(exports.default, { doc, id: "test" })).split('<section class="auto-tds-certification">')[1];
  const footer = render();
  for (const value of ["Issuing User", "User Officer", "0123456789", "issuer@example.test", "WH-1", "/user-signature.png", "/user-seal.png"]) assert.ok(footer.includes(value), value);
  for (const value of ["Company Officer", "Recipient", "/company-signature.png", "/company-seal.png"]) assert.ok(!footer.includes(value), value);
  delete doc.issuerSnapshot;
  assert.ok(!render().includes("Company Officer"));
});
