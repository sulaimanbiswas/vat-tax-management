export const vdsTdsSearchableFields = [
  "supplierName",
  "supplierBinNumber",
  "supplierAddress",
  "vatServiceCode",
  "mushakNo",
  "invoiceNo",
];

export const vdsTdsFilterableFields = [
  "searchTerm",
  "supplierId",
  "vatCodeId",
  "supplierType",
  "status",
];

export const vdsTdsDefaultSelectFields = [
  "supplierId",
  "vatCodeId",
  "supplierName",
  "supplierBinNumber",
  "supplierAddress",
  "vatServiceCode",
  "supplierType",
  "isMfgStd",
  "isIncludedInVat",
  "mushakNo",
  "mushakDate",
  "invoiceNo",
  "invoiceDate",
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

export const vdsTdsDefaultPopulateFields = [
  {
    path: "supplierId",
    select:
      "companyName displayName primaryPhone primaryEmail address binNumber tinNumber tradeLicenseNo nidNumber contractStartDate supplierType supplierCategory supplyType industrySector bankDetails paymentTerms currency creditLimit defaultVatRate defaultTaxRate documents status notes isDeleted createdBy updatedBy deletedBy createdAt updatedAt",
  },
  {
    path: "vatCodeId",
    select:
      "code serviceName description vatRate taxRate isActive createdBy updatedBy deletedBy createdAt updatedAt",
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
