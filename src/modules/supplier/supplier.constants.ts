export const supplierSearchableFields = [
  "companyName",
  "displayName",
  "primaryEmail",
  "primaryPhone",
  "binNumber",
  "tinNumber",
  "tradeLicenseNo",
];

export const supplierFilterableFields = [
  "searchTerm",
  "status",
  "supplierType",
  "supplierCategory",
  "supplyType",
  "industrySector",
];

export const supplierDefaultSelectFields = [
  "companyName",
  "displayName",
  "website",
  "primaryPhone",
  "primaryEmail",
  "address",
  "contactPersons",
  "binNumber",
  "tinNumber",
  "tradeLicenseNo",
  "nidNumber",
  "psrSubmitted",
  "psrFinancialYear",
  "supplierType",
  "supplierCategory",
  "supplyType",
  "industrySector",
  "bankDetails",
  "paymentTerms",
  "currency",
  "creditLimit",
  "defaultVatRate",
  "defaultTaxRate",
  "documents",
  "notes",
  "status",
  "contractStartDate",
  "isDeleted",
];

export const supplierDefaultPopulateFields = [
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
