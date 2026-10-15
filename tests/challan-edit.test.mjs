import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import {
  createChallanSchema,
  updateChallanSchema,
} from "../src/modules/challan/challan.validation.ts";

const id = "aaaaaaaaaaaaaaaaaaaaaaaa";
const previousId = "bbbbbbbbbbbbbbbbbbbbbbbb";
const input = {
  taxType: "tds",
  number: "NEW",
  date: "2026-01-15",
  bank: "Bank",
  totalAmount: 50,
  records: [{ sourceRecordId: id, deductionDate: "2026-01-10" }],
};
const compile = (path) =>
  ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

test("A-Challan defaults server-side, obsolete fields are stripped and other media rejected", () => {
  const parsed = createChallanSchema.parse({
    ...input,
    economicCode: "old",
    paymentReference: "old",
  });
  assert.equal(parsed.paymentMethod, "a-challan");
  assert.equal(parsed.economicCode, undefined);
  assert.equal(parsed.paymentReference, undefined);
  assert.equal(
    createChallanSchema.safeParse({ ...input, paymentMethod: "treasury" })
      .success,
    false,
  );
  assert.equal(updateChallanSchema.safeParse(input).success, false);
  assert.equal(
    updateChallanSchema.parse({ ...input, revision: 0 }).paymentMethod,
    "a-challan",
  );
});

function fixture({
  owner = "owner",
  revision = 0,
  stillLinked = [],
  staleWrite = false,
} = {}) {
  const captured = { writes: [] };
  const existing = {
    _id: "c1",
    revision,
    createdBy: owner,
    records: [{ sourceRecordId: previousId, amount: 50 }],
  };
  const chain = (data) => ({
    session() {
      return this;
    },
    lean: async () => data,
  });
  const deps = {
    mongoose: {
      default: { connection: { transaction: async (fn) => fn("tx") } },
    },
    "@/errors/api-error": { ApiError },
    "@/modules/vds-tds/vds-tds.model": {
      default: {
        find: (query) => {
          captured.sourceQuery = query;
          return chain([{ _id: id, tdsAmount: 50, supplierName: "Supplier" }]);
        },
        updateMany: async (query, update, options) => {
          captured.writes.push({ query, update, options });
          return { matchedCount: 1 };
        },
      },
    },
    "./challan.model": {
      default: {
        init: async () => {},
        findOne: (query) => {
          captured.ownerQuery = query;
          return chain(
            query.createdBy && query.createdBy !== owner ? null : existing,
          );
        },
        findOneAndUpdate: async (query, update, options) => {
          captured.update = { query, update, options };
          return staleWrite ? null : { ...existing, ...update.$set };
        },
        findOneAndDelete: async (query, options) => {
          captured.deletion = { query, options };
          return staleWrite || (revision !== 0 && revision !== query.revision)
            ? null
            : existing;
        },
        distinct: () => ({ session: async () => stillLinked }),
      },
    },
  };
  const exports = {};
  vm.runInNewContext(compile("../src/modules/challan/challan.service.ts"), {
    exports,
    require: (name) => {
      assert.ok(deps[name], name);
      return deps[name];
    },
  });
  return { ...exports, captured };
}

test("editing replaces links, defaults medium, increments revision and releases only unused locks", async () => {
  const { createChallan, captured } = fixture();
  await createChallan(createChallanSchema.parse(input), "owner", false, {
    id: "c1",
    revision: 0,
  });
  assert.equal(captured.ownerQuery.createdBy, "owner");
  assert.equal(captured.sourceQuery.createdBy, "owner");
  assert.equal(captured.update.update.$inc.revision, 1);
  assert.equal(captured.update.update.$set.paymentMethod, "a-challan");
  assert.equal(captured.update.update.$unset.economicCode, 1);
  assert.equal(captured.update.update.$set.createdBy, undefined);
  assert.equal(captured.writes[0].update.$set.challanLocked, true);
  assert.equal(captured.writes[1].query._id.$in[0], previousId);
  assert.equal(captured.writes[1].update.$set.challanLocked, false);
  assert.equal(
    captured.writes[1].options.session,
    captured.update.options.session,
  );
});

test("deleting preserves locks when another TDS/VDS challan still uses the assessment", async () => {
  const { deleteChallan, captured } = fixture({ stillLinked: [previousId] });
  await deleteChallan("c1", 0, "owner", false);
  assert.equal(captured.deletion.query.createdBy, "owner");
  assert.equal(captured.writes[0].update.$set.challanLocked, true);
  assert.equal(
    captured.writes[0].options.session,
    captured.deletion.options.session,
  );
  const free = fixture();
  await free.deleteChallan("c1", 0, "owner", false);
  assert.equal(free.captured.writes[0].update.$set.challanLocked, false);
});

test("owner-only edits/deletes reject other users and stale requests", async () => {
  for (const options of [{ owner: "other" }, { revision: 2 }]) {
    const service = fixture(options);
    await assert.rejects(
      service.createChallan(createChallanSchema.parse(input), "owner", false, {
        id: "c1",
        revision: 0,
      }),
      (error) => [404, 409].includes(error.status),
    );
    await assert.rejects(
      service.deleteChallan("c1", 0, "owner", false),
      (error) => [404, 409].includes(error.status),
    );
    assert.equal(service.captured.writes.length, 0);
  }
  const service = fixture({ owner: "other" });
  await service.deleteChallan("c1", 0, "admin", true);
  assert.equal(service.captured.ownerQuery.createdBy, undefined);
});

test("PATCH and DELETE enforce independent permissions before accessing the database", async () => {
  const helper = {};
  vm.runInNewContext(compile("../src/helpers/checkPermission.ts"), {
    exports: helper,
    require: () => ({ ApiError }),
  });
  let calls = 0;
  const deps = {
    "@/config/dbConnect": {
      default: async () => {
        calls++;
      },
    },
    "@/constants/permission": {
      PERMISSIONS: {
        UPDATE_CHALLAN: "challan:update",
        DELETE_CHALLAN: "challan:delete",
        READ_ALL_VDS_TDS: "vds_tds:read_all",
        READ_OWN_VDS_TDS: "vds_tds:read_own",
      },
    },
    "@/helpers/checkPermission": helper,
    "@/helpers/withActivityLog": { withActivityLog: (_, fn) => fn },
    "@/shared/catchAsync": { catchAsync: (fn) => fn },
    "@/shared/sendResponse": { default: (value) => value },
    "@/modules/challan/challan.service": {},
    "@/modules/challan/challan.validation": {},
  };
  const routes = {};
  vm.runInNewContext(compile("../src/app/api/challan/[id]/route.ts"), {
    exports: routes,
    require: (name) => deps[name],
  });
  for (const [method, permissions] of [
    ["PATCH", "vds_tds:read_all,challan:delete"],
    ["DELETE", "vds_tds:read_all,challan:update"],
    ["PATCH", "challan:update"],
    ["DELETE", "challan:delete"],
  ]) {
    await assert.rejects(
      routes[method](
        { headers: new Headers({ "x-user-permissions": permissions }) },
        {},
      ),
      (error) => error.status === 403,
    );
  }
  assert.equal(calls, 0);
});
