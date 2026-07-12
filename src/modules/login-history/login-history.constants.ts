export const loginHistorySearchableFields = ["name", "description", "slug"];

export const loginHistoryFilterableFields = [
  "searchTerm",
  "userId",
  "ipAddress",
  "browser",
  "os",
  "action",
  "status",
  "createdAt",
  "updatedAt",
];

export const loginHistoryDefaultSelectFields = [
  "userId",
  "email",
  "action",
  "ipAddress",
  "browser",
  "userAgent",
  "os",
  "status",
  "updatedBy",
  "createdAt",
  "updatedAt",
];

export const loginHistoryDefaultPopulateFields = [
  {
    path: "userId",
    select: "name email",
  },
  {
    path: "updatedBy",
    select: "name email",
  },
];
