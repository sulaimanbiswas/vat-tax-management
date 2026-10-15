import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { buildTdsRecipients } from "../src/modules/tax-document/tds-snapshot.ts";
import { snapshotChallans } from "../src/modules/challan/challan-snapshot.ts";

function serviceFixture({ missingChallan = false, mismatchedAmount = false } = {}) {
  const captured = {};
  const chain = data => ({ select() { return this; }, sort() { return this; }, async lean() { return data; } });
  const records = [{ _id: "r1", supplierId: "s1", vatCodeId: "v1", supplierName: "First supplier", invoiceDate: new Date("2026-08-10"), createdAt: new Date("2026-08-12T06:00:00Z"), tdsAmount: 50, invoiceAmount: 1000, status: "finalized" }, { _id: "r2", supplierId: "s2", vatCodeId: "v1", supplierName: "Second supplier", tdsAmount: 20, invoiceAmount: 400, status: "finalized" }];
  const settings = { fiscal: { timezone: "Asia/Dhaka", fiscalYearStartMonth: 7 }, numbering: { resetSequenceEachFiscalYear: true, mushak66NextSequence: 1, mushak66Prefix: "M66", sequencePadding: 4 }, compliance: { requireAuthorizedOfficer: false }, assets: {}, printing: {} };
  const dependencies = {
    "@/modules/challan/challan-snapshot": { snapshotChallans },
    "@/modules/challan/challan.model": { default: { find: query => chain(missingChallan ? [] : [{ _id: "c1", taxType: query.taxType, number: "CH-1", date: "2026-09-01", bank: "Test Bank", totalAmount: 100, records: records.map(row => ({ sourceRecordId: row._id, amount: mismatchedAmount ? 1 : query.taxType === "tds" ? row.tdsAmount : 0, deductionDate: "2026-08-15" })) }]) } },
    "./tds-snapshot": { buildTdsRecipients },
    "@/modules/user/user.model": { default: { findById: id => { captured.issuerId = id; return chain({ name: "Logged-in issuer", designation: "Officer", phone: "0123456789", email: "issuer@example.test", withholdingId: "WH-1", signatureUrl: "/issuer.png", sealUrl: "/issuer-seal.png" }); } } },
    "@/errors/api-error": { ApiError: class extends Error { constructor(status, message) { super(message); this.status = status; } } },
    "@/helpers/date-time": { createDateInTimezone: (value, end) => new Date(`${value}T${end ? "23:59:59" : "00:00:00"}+06:00`) },
    "@/modules/company-settings/company-settings.service": { default: { getOrCreateCompanySettings: async () => ({ toObject: () => ({ company: { legalName: "Issuer" }, tax: { bin: "123" }, registeredAddress: { addressLine1: "Dhaka" } }) }) }, formatSettingsAddress: address => address.addressLine1 },
    "@/modules/document-settings/document-settings.service": { default: { getDocumentSettings: async () => settings } },
    "@/modules/upload/upload.service": { migrateDataUrlAsset: async value => value },
    "@/modules/vds-tds/vds-tds.model": { default: { find: query => { captured.query = query; return chain(records); } } },
    "@/modules/supplier/supplier.model": { default: { find: query => { captured.supplierQuery = query; return chain([{ _id: "s1", tinNumber: "123456789012" }, { _id: "s2" }]); } } },
    "@/modules/vat-code/vat-code.model": { default: { find: () => chain([{ _id: "v1", serviceName: "Service", section: "90(1)" }]) } },
    "./tax-document-counter.model": { default: { updateOne: async query => { captured.counter = query; }, findOneAndUpdate: async () => ({ sequence: 1 }) } },
    "./tax-document.model": { default: { create: async document => { captured.document = document; return document; } } },
  };
  const compiled = ts.transpileModule(readFileSync(new URL("../src/modules/tax-document/tax-document.service.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports, require: name => { assert.ok(dependencies[name], `Unexpected dependency ${name}`); return dependencies[name]; }, Date, Intl });
  return { service: exports.default, previousMonth: exports.getPreviousCalendarMonth, captured };
}

test("date-only TDS generation uses saved data for multiple suppliers without manual details", async () => {
  const { service, captured } = serviceFixture();
  const doc = await service.generateTaxDocument({ documentType: "tds-certificate", filters: { startFrom: "2026-08-01", endTo: "2026-08-31", status: "draft", vatCodeId: "v1", supplyType: "services", searchTerm: "INV" } }, "user1", true);
  assert.equal(captured.query.createdBy, "user1");
  assert.equal(captured.issuerId, "user1");
  assert.equal(doc.issuerSnapshot.name, "Logged-in issuer");
  assert.equal(doc.issuerSnapshot.signatureUrl, "/issuer.png");
  assert.equal(doc.issuerSnapshot.withholdingId, "WH-1");
  assert.equal(captured.query.status, "finalized");
  assert.equal(doc.filters.status, "finalized");
  assert.equal(doc.tdsRecipients[0].items[0].createdAt.toISOString(), "2026-08-12T06:00:00.000Z");
  assert.equal(doc.items[0].createdAt.toISOString(), "2026-08-12T06:00:00.000Z");
  assert.equal(captured.query.vatCodeId, "v1");
  assert.equal(captured.query.supplyType, "services");
  assert.ok(captured.query.$or.length);
  assert.equal(captured.query.invoiceDate.$gte.toISOString(), "2026-07-31T18:00:00.000Z");
  assert.equal(captured.query.invoiceDate.$lte.toISOString(), "2026-08-31T17:59:59.000Z");
  assert.equal(doc.tdsRecipients.length, 2);
  assert.equal(doc.tdsRecipients[0].challans[0].totalAmount, 100);
  assert.equal(doc.tdsRecipients[0].challans[0].certificateAmount, 50);
  assert.equal(doc.tdsRecipients[1].challans[0].certificateAmount, 20);
  assert.equal(doc.challanSnapshots[0].certificateAmount, 70);
  assert.equal(doc.tdsRecipients[0].items[0].deductionDate, "2026-08-15");
  assert.equal(doc.tdsRecipients[0].tin, "123456789012");
  assert.equal(doc.totals.tdsAmount, 70);
  assert.equal(doc.tdsRecipients[0].items[0].section, "90(1)");
  assert.equal(doc.items[0].section, "90(1)");
  assert.equal(doc.tdsDetails, undefined);
  assert.equal(doc.selectionMode, "filtered");
  assert.match(doc.documentNumber, /^TDS\//);
});

test("issuance rejects missing or mismatched deposits before consuming a certificate number", async () => {
  for (const options of [{ missingChallan: true }, { mismatchedAmount: true }]) {
    const { service, captured } = serviceFixture(options);
    await assert.rejects(service.generateTaxDocument({ documentType: "tds-certificate" }, "user1", false), /matching TDS challan/);
    assert.equal(captured.counter, undefined);
    assert.equal(captured.document, undefined);
  }
});

test("no-filter TDS uses the same previous calendar month as Mushak", async () => {
  const { service, previousMonth } = serviceFixture();
  const tds = await service.generateTaxDocument({ documentType: "tds-certificate" }, "user1", false);
  const mushak = await service.generateTaxDocument({ documentType: "mushak-6.6" }, "user1", false);
  const expected = previousMonth("Asia/Dhaka");
  assert.equal(tds.filters.startFrom, expected.start);
  assert.equal(tds.filters.endTo, expected.end);
  assert.equal(tds.periodStart.getTime(), mushak.periodStart.getTime());
  assert.equal(tds.periodEnd.getTime(), mushak.periodEnd.getTime());
  assert.equal(tds.selectionMode, "previous-month");
  assert.equal(mushak.tdsRecipients, undefined);
});
