export const vatCodeSearchableFields = [
  "serviceCode",
  "serviceName",
  "description",
  "section",
];

export const vatCodeFilterableFields = [
  "searchTerm",
  "vatRate",
  "sdRate",
  "status",
];

export const vatCodeDefaultSelectFields = [
  "serviceCode",
  "serviceName",
  "description",
  "section",
  "vatRate",
  "sdRate",
  "status",
  "isDeleted",
];

export const vatCodeDefaultPopulateFields = [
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
