export const vdsTdsSearchableFields = [
  "invoiceNo",
  "mushakNo",
  "supplierName",
  "supplierBinNumber",
  "supplierAddress",
  "vatServiceCode",
  "remark",
];

export const vdsTdsFilterableFields = [
  "searchTerm",
  "supplierId",
  "vatCodeId",
  "supplyType",
  "status",
  "startFrom",
  "endTo",
];

export const vdsTdsDefaultSelectFields = [
  "supplierId",
  "vatCodeId",
  "supplierName",
  "supplierBinNumber",
  "supplierTinNumber",
  "supplierAddress",
  "vatServiceCode",
  "supplyType",
  "isMfgStd",
  "isIncludedInVat",
  "mushakNo",
  "mushakDate",
  "invoiceNo",
  "invoiceDate",
  "remark",
  "invoiceAmount",
  "vatRate",
  "taxRate",
  "vdsAmount",
  "tdsAmount",
  "netPayableAmount",
  "status",
  "createdBy",
  "updatedBy",
  "deletedBy",
];

export const mushakReportDefaultSelectFields = [
  "supplierName",
  "supplierBinNumber",
  "invoiceNo",
  "invoiceDate",
  "invoiceAmount",
  "vatRate",
  "vdsAmount",
  "tdsAmount",
  "netPayableAmount",
  "isIncludedInVat",
  "isMfgStd",
];

export const vdsTdsDefaultPopulateFields = [
  {
    path: "supplierId",
    select:
      "companyName displayName primaryPhone primaryEmail address binNumber tinNumber tradeLicenseNo nidNumber contractStartDate supplyType supplierCategory supplyType industrySector bankDetails paymentTerms currency creditLimit defaultVatRate defaultTaxRate documents status notes isDeleted createdBy updatedBy deletedBy createdAt updatedAt",
  },
  {
    path: "vatCodeId",
    select:
      "code serviceCode serviceName description vatRate taxRate isActive createdBy updatedBy deletedBy createdAt updatedAt",
    options: { skipIsDeleted: true },
  },
  {
    path: "createdBy",
    select: "name phone email",
  },
  {
    path: "updatedBy",
    select: "name phone email",
  },
  {
    path: "deletedBy",
    select: "name phone email",
  },
];
