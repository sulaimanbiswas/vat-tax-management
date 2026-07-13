export const PERMISSIONS = {
  CREATE_ROLE: "role:create",
  READ_ROLE: "role:read",
  UPDATE_ROLE: "role:update",
  SOFT_DELETE_ROLE: "role:soft_delete",
  READ_TRASHED_ROLE: "role:read_trashed",
  RESTORE_ROLE: "role:restore",
  DELETE_ROLE: "role:delete",

  CREATE_USER: "user:create",
  READ_USER: "user:read",
  UPDATE_USER: "user:update",
  SOFT_DELETE_USER: "user:soft_delete",
  READ_TRASHED_USER: "user:read_trashed",
  RESTORE_USER: "user:restore",
  DELETE_USER: "user:delete",
  LOGIN_AS_USER: "user:login_as",

  READ_OWN_LOGIN_HISTORY: "login_history:read_own",
  READ_ALL_LOGIN_HISTORY: "login_history:read_all",
  UPDATE_LOGIN_HISTORY: "login_history:update",
};
