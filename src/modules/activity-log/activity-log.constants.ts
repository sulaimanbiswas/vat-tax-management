export const activityLogSearchableFields = [
  "action",
  "method",
  "endpoint",
  "ipAddress",
  "browser",
  "device",
  "os",
  "userAgent",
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
  "startDate",
  "endDate",
];

export const activityLogDefaultSelectFields = [
  "userId",
  "email",
  "action",
  "method",
  "endpoint",
  "statusCode",
  "ipAddress",
  "browser",
  "device",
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
