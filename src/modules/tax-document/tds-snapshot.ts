import type { ChallanSnapshot } from "../challan/challan-snapshot";

export interface TdsSourceRecord {
  _id: unknown;
  supplierId: unknown;
  vatCodeId?: unknown;
  supplierName?: string;
  supplierAddress?: string;
  vatServiceCode?: string;
  section?: string;
  supplyType?: string;
  invoiceNo?: string;
  invoiceDate?: Date | string;
  createdAt?: Date | string;
  taxRate?: number;
  tdsAmount?: number;
  status?: string;
}

export interface TdsSupplierSource {
  _id: unknown;
  companyName?: string;
  tinNumber?: string;
  address?: {
    billing?: {
      addressLine1?: string;
      addressLine2?: string;
      cityOrUpazila?: string;
      stateOrDistrict?: string;
      postalCode?: string;
      country?: string;
    };
  };
}

export interface TdsRecipientSnapshot {
  challans?: ChallanSnapshot[];
  supplierId: string;
  name: string;
  address: string;
  tin: string;
  items: Array<{
    sourceRecordId: string;
    deductionDate?: string;
    invoiceNo: string;
    invoiceDate?: Date | string;
    createdAt?: Date | string;
    description: string;
    serviceCode: string;
    section?: string;
    taxRate?: number;
    amount: number;
    sourceStatus: string;
  }>;
  total: number;
}

// Snapshot only saved source information. Invoice dates are not deduction dates,
// VAT service codes are not income-tax sections, and a missing TIN is unknown.
export function buildTdsRecipients(
  records: TdsSourceRecord[],
  suppliers: TdsSupplierSource[],
  services: Array<{ _id: unknown; serviceName?: string; section?: string }>,
): TdsRecipientSnapshot[] {
  const supplierMap = new Map(
    suppliers.map((supplier) => [String(supplier._id), supplier]),
  );
  const serviceMap = new Map(
    services.map((service) => [String(service._id), service]),
  );
  const groups = new Map<string, TdsRecipientSnapshot>();
  for (const record of records) {
    const supplierId = String(record.supplierId || record._id);
    const supplier = supplierMap.get(supplierId);
    if (!groups.has(supplierId)) {
      const billing = supplier?.address?.billing;
      groups.set(supplierId, {
        supplierId,
        name: record.supplierName || supplier?.companyName || "",
        address:
          record.supplierAddress ||
          (billing
            ? [
                billing.addressLine1,
                billing.addressLine2,
                billing.cityOrUpazila,
                billing.stateOrDistrict,
                billing.postalCode,
                billing.country,
              ]
                .filter(Boolean)
                .join(", ")
            : ""),
        tin: supplier?.tinNumber?.trim() || "",
        items: [],
        total: 0,
      });
    }
    const group = groups.get(supplierId)!;
    group.items.push({
      sourceRecordId: String(record._id),
      invoiceNo: record.invoiceNo || "",
      invoiceDate: record.invoiceDate,
      createdAt: record.createdAt,
      description:
        serviceMap.get(String(record.vatCodeId))?.serviceName ||
        (record.supplyType === "goods"
          ? "পণ্য সরবরাহ"
          : record.supplyType === "services"
            ? "সেবা সরবরাহ"
            : ""),
      serviceCode: record.vatServiceCode || "",
      section:
        serviceMap.get(String(record.vatCodeId))?.section?.trim() ||
        record.section ||
        undefined,
      taxRate:
        typeof record.taxRate === "number" && Number.isFinite(record.taxRate)
          ? record.taxRate
          : undefined,
      amount: Number(record.tdsAmount || 0),
      sourceStatus: record.status || "",
    });
    group.total = Number(
      (group.total + Number(record.tdsAmount || 0)).toFixed(2),
    );
  }
  return [...groups.values()];
}

// Recover only from the issued snapshot, never from mutable supplier/assessment
// records. Missing historical TINs remain unknown instead of using today's TIN.
export function recoverTdsRecipients(items: Array<Record<string, unknown>>) {
  const records: TdsSourceRecord[] = items.map((item, index) => ({
    _id: item.sourceRecordId || `saved-${index}`,
    supplierId: item.supplierId || item.sourceRecordId || `saved-${index}`,
    supplierName: String(item.supplierName || ""),
    supplierAddress: String(item.supplierAddress || ""),
    vatServiceCode: String(item.vatServiceCode || ""),
    section: typeof item.section === "string" ? item.section : undefined,
    supplyType: String(item.supplyType || ""),
    invoiceNo: String(item.invoiceNo || ""),
    invoiceDate: item.invoiceDate as Date | string | undefined,
    createdAt: item.createdAt as Date | string | undefined,
    taxRate: typeof item.taxRate === "number" ? item.taxRate : undefined,
    tdsAmount: Number(item.tdsAmount || 0),
    status: String(item.sourceStatus || ""),
  }));
  return buildTdsRecipients(
    records,
    items.map((item, index) => ({
      _id: records[index].supplierId,
      tinNumber:
        typeof item.supplierTinNumber === "string"
          ? item.supplierTinNumber
          : "",
    })),
    [],
  );
}
