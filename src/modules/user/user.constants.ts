export const userSearchableFields = ["name", "email", "phone", "username"];

export const userFilterableFields = [
  "searchTerm",
  "role",
  "status",
  "gender",
  "isDeleted",
];

export const userDefaultSelectFields = [
  "name",
  "username",
  "email",
  "phone",
  "role",
  "type",
  "gender",
  "address",
  "profileImage",
  "joinDate",
  "designation",
  "withholdingId",
  "signatureUrl",
  "sealUrl",
  "status",
  "createdAt",
  "updatedAt",
];

export const userDefaultPopulateFields = [
  {
    path: "createdBy",
    select: "name email",
  },
  {
    path: "updatedBy",
    select: "name email",
  },
  {
    path: "role",
    select: "name permissions",
  },
];

export const activeRolePopulate = {
  path: "role",
  select: "name permissions",
  match: { status: { $ne: "inactive" } },
};
