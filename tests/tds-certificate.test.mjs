import assert from "node:assert/strict";
import test from "node:test";
import { generateTaxDocumentSchema } from "../src/modules/tax-document/tax-document.validation.ts";
import { buildTdsRecipients, recoverTdsRecipients } from "../src/modules/tax-document/tds-snapshot.ts";

const records = [
  {
    _id: "r1",
    supplierId: "s1",
    vatCodeId: "v1",
    supplierName: "Saved supplier",
    supplierAddress: "Saved address",
    invoiceNo: "INV-1",
    invoiceDate: "2026-08-04",
    taxRate: 5,
    tdsAmount: 10.1,
    status: "draft",
  },
  {
    _id: "r2",
    supplierId: "s2",
    supplyType: "goods",
    invoiceNo: "INV-2",
    tdsAmount: 20,
    status: "finalized",
  },
  {
    _id: "r3",
    supplierId: "s1",
    invoiceNo: "INV-3",
    tdsAmount: 0.2,
    status: "cancelled",
  },
];
const suppliers = [
  {
    _id: "s1",
    companyName: "Changed name",
    tinNumber: "123456789012",
    address: { billing: { addressLine1: "Changed address" } },
  },
  {
    _id: "s2",
    companyName: "Second supplier",
    address: { billing: { addressLine1: "Street", cityOrUpazila: "Dhaka" } },
  },
];

test("Mushak and TDS both accept only filters, including no filters and date-only selection", () => {
  for (const documentType of ["mushak-6.6", "tds-certificate"]) {
    for (const filters of [
      undefined,
      {},
      { startFrom: "2026-08-01", endTo: "2026-08-31" },
      {
        supplierId: "s1",
        status: "draft",
        vatCodeId: "v1",
        supplyType: "services",
      },
    ]) {
      assert.equal(
        generateTaxDocumentSchema.safeParse({ documentType, filters }).success,
        true,
      );
    }
  }
});

test("reversed periods are rejected; an open-ended period remains supported", () => {
  assert.equal(
    generateTaxDocumentSchema.safeParse({
      documentType: "tds-certificate",
      filters: { startFrom: "2026-08-31", endTo: "2026-08-01" },
    }).success,
    false,
  );
  assert.equal(
    generateTaxDocumentSchema.safeParse({
      documentType: "tds-certificate",
      filters: { startFrom: "2026-08-01" },
    }).success,
    true,
  );
});

test("recipient sections group by supplier, preserve record snapshots and source amounts", () => {
  const groups = buildTdsRecipients(records, suppliers, [
    { _id: "v1", serviceName: "Saved service" },
  ]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].name, "Saved supplier");
  assert.equal(groups[0].address, "Saved address");
  assert.equal(groups[0].tin, "123456789012");
  assert.equal(groups[0].items[0].description, "Saved service");
  assert.equal(groups[0].items[0].invoiceDate, "2026-08-04");
  assert.deepEqual(
    groups[0].items.map((row) => row.sourceRecordId),
    ["r1", "r3"],
  );
  assert.equal(groups[0].total, 10.3);
  assert.equal(groups[1].total, 20);
  assert.equal(groups[1].name, "Second supplier");
  assert.equal(groups[1].address, "Street, Dhaka");
  assert.equal(groups[1].tin, "");
});

test("missing metadata never becomes a fabricated TIN, deduction date or legal section", () => {
  const [group] = buildTdsRecipients([records[0]], [], []);
  assert.equal(group.tin, "");
  assert.equal(group.items[0].deductionDate, undefined);
  assert.equal(group.items[0].section, undefined);
  assert.equal(group.items[0].sourceStatus, "draft");
});

test("snapshots do not change when supplier or service details subsequently change", () => {
  const supplier = structuredClone(suppliers[0]);
  const service = { _id: "v1", serviceName: "Original service" };
  const [group] = buildTdsRecipients([records[0]], [supplier], [service]);
  supplier.tinNumber = "999999999999";
  service.serviceName = "Changed service";
  assert.equal(group.tin, "123456789012");
  assert.equal(group.items[0].description, "Original service");
});

test("an issued document missing recipient groups recovers from saved items without changing tax amounts", () => {
  const items = [
    { sourceRecordId: "r1", supplierId: "s1", supplierName: "Historical supplier", supplierAddress: "Historical address", invoiceNo: "INV-1", invoiceDate: "2026-08-10", tdsAmount: 500, sourceStatus: "finalized" },
    { sourceRecordId: "r2", supplierId: "s1", invoiceNo: "INV-2", tdsAmount: 334.78, sourceStatus: "draft" },
  ];
  const original = structuredClone(items);
  const groups = recoverTdsRecipients(items);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].total, 834.78);
  assert.equal(groups[0].name, "Historical supplier");
  assert.equal(groups[0].tin, "");
  assert.equal(groups[0].items[0].sourceRecordId, "r1");
  assert.equal(groups[0].items[1].sourceStatus, "draft");
  assert.deepEqual(items, original);
  assert.deepEqual(recoverTdsRecipients(items), groups);
});
