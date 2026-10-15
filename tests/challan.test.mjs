import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { createChallanSchema } from "../src/modules/challan/challan.validation.ts";
import { snapshotChallans } from "../src/modules/challan/challan-snapshot.ts";
import { banglaMoneyWords } from "../src/lib/bangla-money-words.ts";

const id = "aaaaaaaaaaaaaaaaaaaaaaaa";
const payload = () =>
  createChallanSchema.parse({
    taxType: "tds",
    number: "CH-01",
    date: "2026-01-15",
    bank: "Bank",
    totalAmount: 100,
    paymentMethod: "a-challan",
    records: [{ sourceRecordId: id, deductionDate: "2026-01-10" }],
  });
test("deposit validation rejects invalid dates, duplicate links, future deposits and fractional paisa", () => {
  for (const patch of [
    { date: "2026-02-30" },
    { date: "2099-01-01" },
    { totalAmount: 1.001 },
    { totalAmount: -1 },
    { records: [{ sourceRecordId: id, deductionDate: "2026-01-16" }] },
    { records: [] },
    { records: [...payload().records, ...payload().records] },
    { paymentMethod: "other", paymentReference: "" },
  ])
    assert.equal(
      createChallanSchema.safeParse({ ...payload(), ...patch }).success,
      false,
      JSON.stringify(patch),
    );
});
test("shared challan shows full deposit but only selected recipient allocations without double counting", () => {
  const challans = [
    {
      _id: "c1",
      taxType: "tds",
      number: "CH-01",
      date: "2026-01-15",
      bank: "Bank",
      totalAmount: 100,
      records: [
        { sourceRecordId: "r1", amount: 10.1 },
        { sourceRecordId: "r2", amount: 20.2 },
        { sourceRecordId: "r3", amount: 30 },
      ],
    },
    {
      _id: "c2",
      taxType: "vds",
      records: [{ sourceRecordId: "r1", amount: 99 }],
    },
  ];
  const first = snapshotChallans(challans, ["r1", "r2", "r1"], "tds");
  assert.equal(first.length, 1);
  assert.equal(first[0].totalAmount, 100);
  assert.equal(first[0].certificateAmount, 30.3);
  assert.equal(
    snapshotChallans(challans, ["r3"], "tds")[0].certificateAmount,
    30,
  );
  challans[0].totalAmount = 500;
  assert.equal(first[0].totalAmount, 100);
  assert.deepEqual(snapshotChallans(challans, ["missing"], "tds"), []);
});
test("Bangla amounts handle zero, paisa, carry and crore", () => {
  assert.equal(banglaMoneyWords(0), "শূন্য টাকা মাত্র");
  assert.equal(banglaMoneyWords(30.3), "ত্রিশ টাকা ত্রিশ পয়সা মাত্র");
  assert.equal(banglaMoneyWords(10000000), "এক কোটি টাকা মাত্র");
  assert.equal(banglaMoneyWords(99.999), "এক শত টাকা মাত্র");
});

function fixture({
  inaccessible = false,
  duplicate = false,
  amount = 50,
} = {}) {
  const capture = {};
  const records = inaccessible
    ? []
    : [
        {
          _id: id,
          tdsAmount: amount,
          supplierName: "Supplier",
          invoiceNo: "INV-1",
        },
      ];
  const dependencies = {
    mongoose: {
      default: {
        connection: { transaction: async (callback) => callback("session") },
      },
    },
    "@/errors/api-error": {
      ApiError: class extends Error {
        constructor(status, message) {
          super(message);
          this.status = status;
        }
      },
    },
    "@/modules/vds-tds/vds-tds.model": {
      default: {
        find: (query) => {
          capture.query = query;
          return {
            session() {
              return this;
            },
            lean: async () => records,
          };
        },
        updateMany: async (query, update, options) => {
          capture.lock = { query, update, options };
          return { matchedCount: records.length };
        },
      },
    },
    "./challan.model": {
      default: {
        init: async () => {},
        create: async (documents, options) => {
          if (duplicate) throw { code: 11000 };
          capture.saved = documents[0];
          capture.options = options;
          return documents;
        },
      },
    },
  };
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(
        new URL("../src/modules/challan/challan.service.ts", import.meta.url),
        "utf8",
      ),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
    { exports, require: (name) => dependencies[name] },
  );
  return { create: exports.createChallan, capture };
}
test("challan creation derives amounts server-side, enforces ownership and locks sources atomically", async () => {
  const { create, capture } = fixture();
  await create(payload(), "owner", false);
  assert.equal(capture.query.createdBy, "owner");
  assert.equal(capture.query.status, "finalized");
  assert.equal(capture.saved.records[0].amount, 50);
  assert.equal(capture.saved.createdBy, "owner");
  assert.equal(capture.lock.update.$set.challanLocked, true);
  assert.equal(capture.lock.options.session, capture.options.session);
});
test("missing access, insufficient deposit, zero deduction and duplicate deposits are rejected", async () => {
  for (const [options, status] of [
    [{ inaccessible: true }, 400],
    [{ amount: 101 }, 400],
    [{ amount: 0 }, 400],
    [{ duplicate: true }, 409],
  ]) {
    await assert.rejects(
      fixture(options).create(payload(), "owner", false),
      (error) => error.status === status,
    );
  }
});
