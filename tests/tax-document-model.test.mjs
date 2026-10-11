import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import mongoose from "mongoose";

test("a cached pre-TDS model retains new recipient snapshots after hot reload", () => {
  const connection = mongoose.createConnection();
  const cached = connection.model("TaxDocument", new mongoose.Schema({ documentNumber: String }));
  const compiled = ts.transpileModule(readFileSync(new URL("../src/modules/tax-document/tax-document.model.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports, require: name => {
    assert.equal(name, "mongoose");
    return { Schema: mongoose.Schema, models: connection.models, model: connection.model.bind(connection) };
  } });
  assert.equal(exports.default, cached);
  const recipients = [{ supplierId: "s1", name: "Supplier", items: [{ amount: 834.78 }], total: 834.78 }];
  const saved = new cached({ documentNumber: "TDS/2026-27/000001", tdsRecipients: recipients }).toObject();
  assert.equal(saved.tdsRecipients[0].total, 834.78);
  assert.equal(saved.tdsRecipients[0].items[0].amount, 834.78);
  assert.ok(cached.schema.path("tdsDetails"));
});

test("a cached VAT-code model retains Section on create and hydration", () => {
  const connection = mongoose.createConnection();
  const cached = connection.model("VatCode", new mongoose.Schema({ serviceCode: String }));
  const compiled = ts.transpileModule(readFileSync(new URL("../src/modules/vat-code/vat-code.model.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports, require: name => {
    assert.equal(name, "mongoose");
    return { Schema: mongoose.Schema, models: connection.models, model: connection.model.bind(connection) };
  } });
  assert.equal(exports.default, cached);
  const saved = new cached({ serviceCode: "S1", section: " 90(1) " }).toObject();
  assert.equal(saved.section, "90(1)");
  assert.equal(cached.hydrate(saved).section, "90(1)");
});
