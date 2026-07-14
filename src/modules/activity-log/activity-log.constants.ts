export const activityLogSearchableFields = [
  "action",
  "method",
  "endpoint",
  "statusCode",
];

export const activityLogFilterableFields = [
  "searchTerm",
  "userId",
  "ipAddress",
  "browser",
  "os",
  "action",
  "status",
  "createdAt",
];

export const activityLogDefaultSelectFields = [
  "userId",
  "email",
  "action",
  "ipAddress",
  "browser",
  "userAgent",
  "os",
  "status",
  "createdAt",
];

export const activityLogDefaultPopulateFields = [
  {
    path: "userId",
    select: "name email",
  },
];
