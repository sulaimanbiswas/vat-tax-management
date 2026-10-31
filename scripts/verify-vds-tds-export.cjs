// Run with: node scripts/verify-vds-tds-export.cjs
/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS verification runner. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const ExcelJS = require("exceljs");

// Compile application TS in memory, preserving the application's alias imports.
const cache = new Map();
const overrides = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const mod = new Module(file, module);
  cache.set(file, mod);
  mod.filename = file;
  mod.paths = Module._nodeModulePaths(path.dirname(file));
  const originalRequire = mod.require.bind(mod);
  mod.require = (id) => {
    if (overrides.has(id)) return overrides.get(id);
    if (id.startsWith("@/") || id.startsWith(".")) {
      const target = id.startsWith("@/")
        ? path.resolve("src", id.slice(2))
        : path.resolve(path.dirname(file), id);
      if (fs.existsSync(`${target}.ts`)) return load(`${target}.ts`);
    }
    return originalRequire(id);
  };
  mod._compile(
    ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    }).outputText,
    file,
  );
  return mod.exports;
}

async function main() {
  const { buildExportQuery, createExportWorkbook } = load(
    "src/modules/vds-tds/vds-tds-export.ts",
  );
  const model = load("src/modules/vds-tds/vds-tds.model.ts").default;
  const timezone = "Asia/Dhaka";
  // UTC is still September, while Dhaka is already in October.
  const query = buildExportQuery(
    {},
    timezone,
    "owner",
    new Date("2026-09-30T20:00:00Z"),
  );
  assert.equal(query.createdBy, "owner");
  assert.equal(
    Date.prototype.toISOString.call(query.invoiceDate.$gte),
    "2026-09-30T18:00:00.000Z",
  );
  assert.equal(
    Date.prototype.toISOString.call(query.invoiceDate.$lte),
    "2026-10-31T17:59:59.999Z",
  );
  const leap = buildExportQuery(
    { searchTerm: "  " },
    timezone,
    undefined,
    new Date("2028-02-15"),
  );
  assert.equal(
    Date.prototype.toISOString.call(leap.invoiceDate.$lte),
    "2028-02-29T17:59:59.999Z",
  );
  const filtered = buildExportQuery(
    {
      supplierId: "012345678901234567890123",
      vatCodeId: "123456789012345678901234",
      supplyType: "goods",
      status: "draft",
      searchTerm: "INV",
      startFrom: "2026-01-01",
      endTo: "2026-01-02",
    },
    timezone,
  );
  assert.equal(filtered.supplierId, "012345678901234567890123");
  assert.equal(filtered.vatCodeId, "123456789012345678901234");
  assert.equal(filtered.supplyType, "goods");
  assert.equal(filtered.status, "draft");
  assert.equal(filtered.$or.length, 6);
  assert.equal(filtered.$or[0].supplierName.$regex, "INV");
  assert.equal(filtered.createdBy, undefined);
  assert.equal(
    Date.prototype.toISOString.call(filtered.invoiceDate.$gte),
    "2025-12-31T18:00:00.000Z",
  );
  const statusOnly = buildExportQuery({ status: "cancelled" }, timezone);
  assert.equal(statusOnly.invoiceDate, undefined);
  assert.equal(statusOnly.isMfgStd, undefined);
  assert.equal(statusOnly.isIncludedInVat, undefined);
  assert.equal(statusOnly.vatRate, undefined);
  assert.deepEqual(statusOnly.isDeleted, { $ne: true });
  assert.ok(
    buildExportQuery({ endTo: "2026-01-02" }, timezone).invoiceDate.$lte,
  );
  for (const input of [
    { startFrom: "2026-02-30" },
    { startFrom: "2026-02-02", endTo: "2026-02-01" },
    { supplierId: "bad-id" },
    { status: "unknown" },
  ])
    assert.throws(() => buildExportQuery(input, timezone));

  const schemaFields = Object.keys(model.schema.paths);
  const record = {
    _id: new (require("mongoose").Types.ObjectId)("012345678901234567890123"),
    supplierName: "বাংলা সরবরাহকারী",
    supplierBinNumber: "0012345678901",
    supplierId: {
      _id: new (require("mongoose").Types.ObjectId)("123456789012345678901234"),
      tinNumber: "001234567890",
    },
    createdBy: {
      _id: new (require("mongoose").Types.ObjectId)("234567890123456789012345"),
      name: "Export Creator",
    },
    updatedBy: { name: "Export Updater" },
    deletedBy: { name: "Export Deleter" },
    invoiceNo: "=1+1",
    invoiceDate: new Date("2026-10-01T18:00:00Z"),
    invoiceAmount: 1234.56,
    vatRate: 15,
    taxRate: 0,
    isMfgStd: true,
    isIncludedInVat: false,
    isDeleted: false,
    legacyField: "Retained",
  };
  const output = await createExportWorkbook([record], schemaFields, timezone);
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(output);
  const sheet = book.worksheets[0];
  const headers = sheet.getRow(1).values.slice(1);
  assert.equal(headers.length, schemaFields.length + 2);
  assert.equal(sheet.rowCount, 2);
  const cell = (name) => sheet.getCell(2, headers.indexOf(name) + 1);
  assert.equal(cell("Supplier BIN Number").value, "0012345678901");
  assert.equal(cell("Supplier TIN Number").value, "001234567890");
  assert.equal(cell("Supplier TIN Number").type, ExcelJS.ValueType.String);
  assert.equal(cell("Supplier ID").value, "123456789012345678901234");
  assert.equal(cell("Created By").value, "Export Creator");
  assert.equal(cell("Updated By").value, "Export Updater");
  assert.equal(cell("Deleted By").value, "Export Deleter");
  assert.ok(!headers.includes("Updated By (User ID)"));
  assert.ok(!headers.includes("Deleted By (User ID)"));
  assert.ok(!headers.includes("Created By (User ID)"));
  assert.equal(cell("Record ID").value, "012345678901234567890123");
  assert.equal(cell("Supplier Name").value, "বাংলা সরবরাহকারী");
  assert.equal(cell("Invoice Number").value, "=1+1");
  assert.equal(cell("Invoice Number").type, ExcelJS.ValueType.String);
  assert.equal(cell("Invoice Amount").value, 1234.56);
  assert.equal(cell("VAT Rate (%)").value, 15);
  assert.equal(cell("VAT Term").value, "Excluding");
  assert.equal(cell("Manufacturer / Standard").value, "Yes");
  assert.equal(
    cell("Invoice Date").value.toISOString(),
    "2026-10-02T00:00:00.000Z",
  );
  assert.equal(cell("Legacy Field").value, "Retained");
  assert.ok(sheet.autoFilter);
  assert.equal(sheet.views[0].ySplit, 1);
  const empty = new ExcelJS.Workbook();
  await empty.xlsx.load(await createExportWorkbook([], schemaFields, timezone));
  assert.equal(empty.worksheets[0].rowCount, 1);
  assert.equal(empty.worksheets[0].columnCount, schemaFields.length + 1);
  const missing = new ExcelJS.Workbook();
  await missing.xlsx.load(
    await createExportWorkbook(
      [{ supplierId: null, createdBy: null, updatedBy: null, deletedBy: null }],
      schemaFields,
      timezone,
    ),
  );
  const missingSheet = missing.worksheets[0];
  const missingHeaders = missingSheet.getRow(1).values.slice(1);
  for (const name of [
    "Supplier TIN Number",
    "Created By",
    "Updated By",
    "Deleted By",
  ])
    assert.equal(
      missingSheet.getCell(2, missingHeaders.indexOf(name) + 1).value,
      null,
    );

  // Exercise the actual route and permission checks without connecting to a database.
  overrides.set("@/config/dbConnect", async () => {});
  overrides.set("@/shared/catchAsync", { catchAsync: (fn) => fn });
  let capturedQuery;
  const populatedPaths = new Set();
  overrides.set("@/modules/vds-tds/vds-tds.model", {
    schema: model.schema,
    find(query) {
      capturedQuery = query;
      return {
        select(value) {
          assert.equal(value, "+isDeleted");
          return this;
        },
        populate(options) {
          populatedPaths.add(options.path);
          assert.equal(options.options.skipIsDeleted, true);
          if (options.path === "supplierId") {
            assert.equal(options.select, "tinNumber");
            assert.deepEqual(options.transform(null, "missing-id"), {
              _id: "missing-id",
            });
          } else {
            assert.ok(
              ["createdBy", "updatedBy", "deletedBy"].includes(options.path),
            );
            assert.equal(options.select, "name");
          }
          return this;
        },
        sort() {
          return this;
        },
        async lean() {
          return [record];
        },
      };
    },
  });
  const { GET } = load("src/app/api/vds-tds/export/route.ts");
  const { NextRequest } = require("next/server");
  const { PERMISSIONS } = load("src/constants/permission.ts");
  const request = (permission, userId = "owner") =>
    new NextRequest(
      "http://localhost/api/vds-tds/export?status=draft&page=2&limit=10&createdBy=someone-else",
      {
        headers: {
          ...(permission ? { "x-user-permissions": permission } : {}),
          ...(userId ? { "x-user-id": userId } : {}),
        },
      },
    );
  await assert.rejects(
    () => GET(request()),
    (error) => error.statusCode === 403,
  );
  await assert.rejects(
    () => GET(request(PERMISSIONS.READ_ALL_VDS_TDS, "")),
    (error) => error.statusCode === 401,
  );
  const response = await GET(request(PERMISSIONS.READ_OWN_VDS_TDS));
  assert.equal(capturedQuery.createdBy, "owner");
  assert.equal(capturedQuery.status, "draft");
  assert.equal(capturedQuery.invoiceDate, undefined);
  assert.equal(capturedQuery.page, undefined);
  assert.equal(capturedQuery.limit, undefined);
  assert.equal(response.status, 200);
  assert.ok(response.headers.get("Content-Type").includes("spreadsheetml"));
  assert.ok(response.headers.get("Content-Disposition").includes(".xlsx"));
  const downloaded = new ExcelJS.Workbook();
  await downloaded.xlsx.load(Buffer.from(await response.arrayBuffer()));
  assert.equal(downloaded.worksheets[0].rowCount, 2);
  assert.deepEqual([...populatedPaths].sort(), [
    "createdBy",
    "deletedBy",
    "supplierId",
    "updatedBy",
  ]);
  const downloadedHeaders = downloaded.worksheets[0].getRow(1).values.slice(1);
  assert.equal(
    downloaded.worksheets[0].getCell(
      2,
      downloadedHeaders.indexOf("Supplier TIN Number") + 1,
    ).value,
    "001234567890",
  );
  assert.equal(
    downloaded.worksheets[0].getCell(
      2,
      downloadedHeaders.indexOf("Created By") + 1,
    ).value,
    "Export Creator",
  );
  await GET(request(PERMISSIONS.READ_ALL_VDS_TDS));
  assert.equal(capturedQuery.createdBy, undefined);
  console.log(
    "PASS: current month/timezone/leap year, every filter, permissions query, invalid inputs, all schema/legacy columns, empty export, XLSX round-trip and cell types.",
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
