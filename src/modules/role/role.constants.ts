export const roleSearchableFields = ["name", "description", "slug"];

export const roleFilterableFields = [
  "searchTerm",
  "isDefault",
  "level",
  "status",
  "isDeleted",
  "createdAt",
  "updatedAt",
];

export const roleDefaultFields = [
  "name",
  "description",
  "slug",
  "permissions",
  "isDefault",
  "level",
  "status",
  "isDeleted",
  "createdBy",
  "updatedBy",
  "createdAt",
  "updatedAt",
];

export const roleDefaultSelectFields = [
  "name",
  "description",
  "slug",
  "permissions",
  "isDefault",
  "level",
  "status",
  "isDeleted",
  "createdBy",
  "updatedBy",
  "createdAt",
  "updatedAt",
];

export const roleDefaultPopulateFields = [
  {
    path: "createdBy",
    select: "name email",
  },
  {
    path: "updatedBy",
    select: "name email",
  },
];
