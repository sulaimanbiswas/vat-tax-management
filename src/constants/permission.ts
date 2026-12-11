export const PERMISSIONS = {
  // ROLE PERMISSIONS
  READ_ROLE: "role:read",
  CREATE_ROLE: "role:create",
  UPDATE_ROLE: "role:update",
  SOFT_DELETE_ROLE: "role:soft_delete",
  READ_TRASHED_ROLE: "role:read_trashed",
  RESTORE_ROLE: "role:restore",
  DELETE_ROLE: "role:delete",

  // USER PERMISSIONS
  READ_USER: "user:read",
  CREATE_USER: "user:create",
  UPDATE_USER: "user:update",
  SOFT_DELETE_USER: "user:soft_delete",
  READ_TRASHED_USER: "user:read_trashed",
  RESTORE_USER: "user:restore",
  DELETE_USER: "user:delete",
  LOGIN_AS_USER: "user:login_as",

  // SUPPLIER PERMISSIONS
  READ_ALL_SUPPLIER: "supplier:read_all",
  READ_OWN_SUPPLIER: "supplier:read_own",
  CREATE_SUPPLIER: "supplier:create",
  UPDATE_SUPPLIER: "supplier:update",
  SOFT_DELETE_SUPPLIER: "supplier:soft_delete",
  READ_TRASHED_SUPPLIER: "supplier:read_trashed",
  RESTORE_SUPPLIER: "supplier:restore",
  DELETE_SUPPLIER: "supplier:delete",

  // VAT CODE PERMISSIONS
  READ_VAT_CODE: "vat_code:read",
  CREATE_VAT_CODE: "vat_code:create",
  UPDATE_VAT_CODE: "vat_code:update",
  SOFT_DELETE_VAT_CODE: "vat_code:soft_delete",
  READ_TRASHED_VAT_CODE: "vat_code:read_trashed",
  RESTORE_VAT_CODE: "vat_code:restore",
  DELETE_VAT_CODE: "vat_code:delete",

  // VDS/TDS PERMISSIONS
  READ_ALL_VDS_TDS: "vds_tds:read_all",
  READ_OWN_VDS_TDS: "vds_tds:read_own",
  CREATE_VDS_TDS: "vds_tds:create",
  UPDATE_VDS_TDS: "vds_tds:update",
  SOFT_DELETE_VDS_TDS: "vds_tds:soft_delete",
  READ_TRASHED_VDS_TDS: "vds_tds:read_trashed",
  RESTORE_VDS_TDS: "vds_tds:restore",
  DELETE_VDS_TDS: "vds_tds:delete",

  // CHALLAN PERMISSIONS (read scope follows VDS/TDS permissions)
  UPDATE_CHALLAN: "challan:update",
  DELETE_CHALLAN: "challan:delete",

  // TAX DOCUMENT PERMISSIONS
  READ_ALL_TAX_DOCUMENT: "tax_document:read_all",
  READ_OWN_TAX_DOCUMENT: "tax_document:read_own",
  CREATE_TAX_DOCUMENT: "tax_document:create",
  DELETE_TAX_DOCUMENT: "tax_document:delete",

  // COMPANY & COMPLIANCE SETTINGS PERMISSIONS
  READ_COMPANY_SETTINGS: "company_settings:read",
  UPDATE_COMPANY_SETTINGS: "company_settings:update",
  READ_SITE_SETTINGS: "site_settings:read",
  UPDATE_SITE_SETTINGS: "site_settings:update",
  READ_DOCUMENT_SETTINGS: "document_settings:read",
  UPDATE_DOCUMENT_SETTINGS: "document_settings:update",

  // LOGIN HISTORY PERMISSIONS
  READ_ALL_LOGIN_HISTORY: "login_history:read_all",
  READ_OWN_LOGIN_HISTORY: "login_history:read_own",
  UPDATE_LOGIN_HISTORY: "login_history:update",

  // ACTIVITY LOG PERMISSIONS
  READ_ALL_ACTIVITY_LOG: "activity_log:read_all",
  READ_OWN_ACTIVITY_LOG: "activity_log:read_own",
};

export const dashboardReadPermissions = [
  PERMISSIONS.READ_ALL_VDS_TDS,
  PERMISSIONS.READ_OWN_VDS_TDS,
  PERMISSIONS.READ_ALL_SUPPLIER,
  PERMISSIONS.READ_OWN_SUPPLIER,
  PERMISSIONS.READ_ALL_TAX_DOCUMENT,
  PERMISSIONS.READ_OWN_TAX_DOCUMENT,
  PERMISSIONS.READ_ALL_ACTIVITY_LOG,
  PERMISSIONS.READ_OWN_ACTIVITY_LOG,
];
