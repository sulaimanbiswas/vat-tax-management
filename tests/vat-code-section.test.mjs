import assert from "node:assert/strict";
import test from "node:test";
import { createVatCodeZodSchema, updateVatCodeZodSchema, createVatCodeFormSchema } from "../src/modules/vat-code/vat-code.validation.ts";
import { vatCodeDefaultSelectFields } from "../src/modules/vat-code/vat-code.constants.ts";
import { buildTdsRecipients, recoverTdsRecipients } from "../src/modules/tax-document/tds-snapshot.ts";

test("VAT sections survive form/API validation and are returned when reopening a code", () => {
  const form = createVatCodeFormSchema.parse({ serviceCode: "S1", serviceName: "Service", section: "  ৯০(১)(ক)  ", vatRate: "15", sdRate: "5", status: "active" });
  const saved = createVatCodeZodSchema.parse({ ...form, vatRate: 15, sdRate: 5 });
  assert.equal(saved.section, "৯০(১)(ক)");
  assert.ok(vatCodeDefaultSelectFields.includes("section"));
  assert.equal(updateVatCodeZodSchema.parse({ section: "" }).section, "");
  assert.equal(updateVatCodeZodSchema.parse({ status: "active" }).section, undefined);
  assert.equal(updateVatCodeZodSchema.safeParse({ section: "x".repeat(101) }).success, false);
});

test("TDS uses each row's VAT-code section and preserves it after later edits", () => {
  const codes = [{ _id: "v1", serviceName: "One", section: "90(1)" }, { _id: "v2", serviceName: "Two", section: "91" }];
  const [group] = buildTdsRecipients([
    { _id: "r1", supplierId: "s1", vatCodeId: "v1", tdsAmount: 50 },
    { _id: "r2", supplierId: "s1", vatCodeId: "v2", tdsAmount: 20 },
    { _id: "r3", supplierId: "s1", vatCodeId: "v3", tdsAmount: 10 },
  ], [], codes);
  assert.deepEqual(group.items.map(item => item.section), ["90(1)", "91", undefined]);
  codes[0].section = "Changed";
  assert.equal(group.items[0].section, "90(1)");
  assert.equal(group.total, 80);
  const [recovered] = recoverTdsRecipients([{ sourceRecordId: "r1", supplierId: "s1", section: "90(1)", tdsAmount: 50 }]);
  assert.equal(recovered.items[0].section, "90(1)");
});
