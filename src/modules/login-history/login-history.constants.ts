export const loginHistorySearchableFields = [
  "email",
  "action",
  "ipAddress",
  "browser",
  "device",
  "os",
  "userAgent",
];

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
  "startDate",
  "endDate",
];

export const loginHistoryDefaultSelectFields = [
  "userId",
  "email",
  "action",
  "ipAddress",
  "browser",
  "device",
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
