export const patientSearchableFields = [
  "patientId",
  "name",
  "email",
  "phone",
  "address",
  "emergencyContact.name",
  "emergencyContact.relationship",
  "emergencyContact.phone",
  "pastIllnesses",
  "familyHistory",
  "allergies",
  "addictions",
  "miasm",
  "thermalState",
  "temperament",
  "constitution",
  "diathesis",
];

export const patientFilterableFields = [
  "searchTerm",
  "status",
  "gender",
  "bloodGroup",
];

export const patientDefaultSelectFields = [
  "patientId",
  "name",
  "dateOfBirth",
  "age",
  "gender",
  "bloodGroup",
  "maritalStatus",
  "occupation",
  "phone",
  "email",
  "address",
  "emergencyContact",
  "pastIllnesses",
  "familyHistory",
  "allergies",
  "addictions",
  "miasm",
  "thermalState",
  "temperament",
  "constitution",
  "diathesis",
  "status",
];

export const patientDefaultPopulateFields = [
  {
    path: "createdBy",
    select: "name email",
  },
  {
    path: "updatedBy",
    select: "name email",
  },
];
