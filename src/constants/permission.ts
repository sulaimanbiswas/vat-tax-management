export const PERMISSIONS = {
  // ROLE PERMISSIONS
  CREATE_ROLE: "role:create",
  READ_ROLE: "role:read",
  UPDATE_ROLE: "role:update",
  SOFT_DELETE_ROLE: "role:soft_delete",
  READ_TRASHED_ROLE: "role:read_trashed",
  RESTORE_ROLE: "role:restore",
  DELETE_ROLE: "role:delete",

  // USER PERMISSIONS
  CREATE_USER: "user:create",
  READ_USER: "user:read",
  UPDATE_USER: "user:update",
  SOFT_DELETE_USER: "user:soft_delete",
  READ_TRASHED_USER: "user:read_trashed",
  RESTORE_USER: "user:restore",
  DELETE_USER: "user:delete",
  LOGIN_AS_USER: "user:login_as",

  // PATIENT PERMISSIONS
  CREATE_PATIENT: "patient:create",
  READ_ALL_PATIENT: "patient:read_all",
  READ_OWN_PATIENT: "patient:read_own",
  UPDATE_PATIENT: "patient:update",
  SOFT_DELETE_PATIENT: "patient:soft_delete",
  READ_TRASHED_PATIENT: "patient:read_trashed",
  RESTORE_PATIENT: "patient:restore",
  DELETE_PATIENT: "patient:delete",

  // LOGIN HISTORY PERMISSIONS
  READ_ALL_LOGIN_HISTORY: "login_history:read_all",
  READ_OWN_LOGIN_HISTORY: "login_history:read_own",
  UPDATE_LOGIN_HISTORY: "login_history:update",

  // ACTIVITY LOG PERMISSIONS
  READ_ALL_ACTIVITY_LOG: "activity_log:read_all",
  READ_OWN_ACTIVITY_LOG: "activity_log:read_own",
};
