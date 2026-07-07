export const userSearchableFields = [
  "name",
  "email",
  "phone",
  "username",
  "designation",
  "registrationNo",
];

export const userFilterableFields = [
  "searchTerm",
  "role",
  "status",
  "gender",
  "bloodGroup",
  "isDeleted",
];

export const userDefaultSelectFields = [
  "name",
  "username",
  "email",
  "phone",
  "role",
  "gender",
  "bloodGroup",
  "address",
  "profileImage",
  "joinDate",
  "designation",
  "degrees",
  "registrationNo",
  "experienceYears",
  "consultationFee",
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
