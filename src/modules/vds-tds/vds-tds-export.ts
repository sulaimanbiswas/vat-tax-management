import { literalSearch } from "@/helpers/paginationHelper";
import ExcelJS from "exceljs";
import { z } from "zod";
import { ApiError } from "@/errors/api-error";
import { createDateInTimezone } from "@/helpers/date-time";
import { vdsTdsSearchableFields } from "./vds-tds.constants";

const exportFilterSchema = z.object({
  searchTerm: z.string().trim().optional(),
  supplierId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
  vatCodeId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
  supplyType: z.enum(["goods", "services"]).optional(),
  status: z.enum(["draft", "finalized", "cancelled"]).optional(),
  startFrom: z.iso.date().optional(),
  endTo: z.iso.date().optional(),
});

export function buildExportQuery(
  input: Record<string, string>,
  timezone: string,
  ownUserId?: string,
  now = new Date(),
) {
  const filters = exportFilterSchema.parse(
    Object.fromEntries(
      Object.entries(input).filter(([, value]) => value.trim() !== ""),
    ),
  );
  if (!Object.values(filters).some(Boolean)) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
    }).formatToParts(now);
    const year = Number(parts.find((part) => part.type === "year")!.value);
    const month = Number(parts.find((part) => part.type === "month")!.value);
    const prefix = `${year}-${String(month).padStart(2, "0")}`;
    filters.startFrom = `${prefix}-01`;
    filters.endTo = `${prefix}-${new Date(Date.UTC(year, month, 0)).getUTCDate()}`;
  }
  if (filters.startFrom && filters.endTo && filters.startFrom > filters.endTo) {
    throw new ApiError(400, "Start date cannot be after end date");
  }
  const query: Record<string, unknown> = { isDeleted: { $ne: true } };
  if (ownUserId !== undefined) query.createdBy = ownUserId;
  for (const field of [
    "supplierId",
    "vatCodeId",
    "supplyType",
    "status",
  ] as const) {
    if (filters[field]) query[field] = filters[field];
  }
  const { searchTerm } = filters;
  if (searchTerm) {
    query.$or = vdsTdsSearchableFields.map((field) => ({
      [field]: { $regex: literalSearch(searchTerm), $options: "i" },
    }));
  }
  if (filters.startFrom || filters.endTo) {
    query.invoiceDate = {
      ...(filters.startFrom
        ? { $gte: createDateInTimezone(filters.startFrom, false, timezone) }
        : {}),
      ...(filters.endTo
        ? { $lte: createDateInTimezone(filters.endTo, true, timezone) }
        : {}),
    };
  }
  return query;
}

const headers: Record<string, string> = {
  supplierName: "Supplier Name",
  supplierBinNumber: "Supplier BIN Number",
  supplierTinNumber: "Supplier TIN Number",
  supplierAddress: "Supplier Address",
  vatServiceCode: "VAT Service Code",
  vatServiceName: "VAT Service Name",
  vatSection: "Section",
  supplyType: "Supply Type",
  isMfgStd: "Manufacturer / Standard",
  isIncludedInVat: "VAT Term",
  mushakNo: "Mushak Number",
  mushakDate: "Mushak Date",
  invoiceNo: "Invoice Number",
  invoiceDate: "Invoice Date",
  remark: "Remark",
  invoiceAmount: "Invoice Amount",
  vatRate: "VAT Rate (%)",
  taxRate: "Tax Rate (%)",
  vdsAmount: "VDS Amount",
  tdsAmount: "TDS Amount",
  netPayableAmount: "Net Payable Amount",
  status: "Status",
  challanLocked: "Challan Locked",
  isDeleted: "Deleted",
  createdBy: "Created By",
  updatedBy: "Updated By",
  deletedBy: "Deleted By",
  createdAt: "Created At",
  updatedAt: "Updated At",
  __v: "Document Version",
};

const derivedFields = new Set([
  "supplierTinNumber",
  "vatServiceName",
  "vatSection",
]);
const excludedFields = new Set(["_id", "supplierId", "vatCodeId"]);

export async function createExportWorkbook(
  records: Record<string, unknown>[],
  schemaFields: string[],
  timezone: string,
) {
  records = records.map((record) => {
    const supplier = record.supplierId as
      { tinNumber?: string } | null | undefined;
    const vatCode = record.vatCodeId as
      | { serviceCode?: string; serviceName?: string; section?: string }
      | null
      | undefined;
    const creator = record.createdBy as { name?: string } | null | undefined;
    const updater = record.updatedBy as { name?: string } | null | undefined;
    const deleter = record.deletedBy as { name?: string } | null | undefined;
    return {
      ...record,
      supplierTinNumber:
        supplier?.tinNumber ?? record.supplierTinNumber ?? null,
      vatServiceCode: record.vatServiceCode || vatCode?.serviceCode || null,
      vatServiceName: vatCode?.serviceName ?? record.vatServiceName ?? null,
      vatSection: vatCode?.section ?? record.vatSection ?? null,
      createdBy: creator?.name ?? null,
      updatedBy: updater?.name ?? null,
      deletedBy: deleter?.name ?? null,
    };
  });
  // Include schema columns even when empty, and retain any legacy database fields.
  const fields = [
    ...new Set([
      ...Object.keys(headers).filter(
        (key) => schemaFields.includes(key) || derivedFields.has(key),
      ),
      ...schemaFields,
      ...records.flatMap((record) => Object.keys(record)),
    ]),
  ].filter((key) => !excludedFields.has(key));
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("VDS TDS Assessments", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  sheet.columns = fields.map((key) => ({
    key,
    header:
      headers[key] ||
      key
        .replace(/([a-z\d])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    width: key === "supplierAddress" ? 45 : 25,
  }));
  const dateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  for (const record of records) {
    sheet.addRow(
      fields.map((key) => {
        const value = record[key];
        if (value == null) return null;
        if (value instanceof Date) {
          const parts = dateFormatter.formatToParts(value);
          const part = (name: Intl.DateTimeFormatPartTypes) =>
            Number(parts.find((p) => p.type === name)!.value);
          // Excel dates have no timezone; store the configured local wall-clock time.
          return new Date(
            Date.UTC(
              part("year"),
              part("month") - 1,
              part("day"),
              part("hour"),
              part("minute"),
              part("second"),
            ),
          );
        }
        if (key === "isIncludedInVat") return value ? "Including" : "Excluding";
        if (typeof value === "boolean") return value ? "Yes" : "No";
        if (typeof value === "number" || typeof value === "string")
          return value;
        if (typeof value === "object" && "toHexString" in value)
          return String(value);
        return JSON.stringify(value);
      }),
    );
  }
  sheet.getRow(1).height = 32;
  sheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF166534" },
    };
    cell.alignment = { vertical: "middle", wrapText: true };
  });
  fields.forEach((key, index) => {
    const column = sheet.getColumn(index + 1);
    if (["mushakDate", "invoiceDate"].includes(key))
      column.numFmt = "yyyy-mm-dd";
    else if (["createdAt", "updatedAt"].includes(key))
      column.numFmt = "yyyy-mm-dd hh:mm:ss";
    else if (key.endsWith("Amount")) column.numFmt = "#,##0.00";
    else if (key.endsWith("Rate")) column.numFmt = '0.00"%"';
  });
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: records.length + 1, column: fields.length },
  };
  workbook.creator = "VDS TDS Management";
  workbook.description = `Assessment export. Dates and times: ${timezone}.`;
  return workbook.xlsx.writeBuffer();
}
