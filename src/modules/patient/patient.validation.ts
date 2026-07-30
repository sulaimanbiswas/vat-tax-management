import z from "zod";

export const createPatientZodSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dateOfBirth: z.date().optional(),
  age: z.number().nonnegative("Age must be a non-negative number").optional(),
  gender: z.enum(["male", "female", "other"]),
  bloodGroup: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .optional(),
  maritalStatus: z
    .enum(["single", "married", "divorced", "widowed"])
    .optional(),
  occupation: z.string().optional(),
  phone: z.string().min(1, "Phone number is required"),
  email: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z
    .object({
      name: z.string(),
      relationship: z.string(),
      phone: z.string(),
    })
    .optional(),
  pastIllnesses: z.array(z.string()).optional(),
  familyHistory: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  addictions: z.array(z.string()).optional(),
  miasm: z
    .enum(["Psora", "Sycosis", "Syphilis", "Tubercular", "Mixed"])
    .optional(),
  thermalState: z.enum(["Chilly", "Hot", "Ambithermal"]).optional(),
  temperament: z
    .enum(["Nervous", "Bilious", "Sanguine", "Phlegmatic"])
    .optional(),
  constitution: z.string().optional(),
  diathesis: z.string().optional(),
  status: z.enum(["active", "inactive", "deceased"]),
  createdBy: z.string().optional(),
});

export const updatePatientZodSchema = createPatientZodSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided for update",
  );

export const createPatientFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dateOfBirth: z.date().optional(),
  age: z.string().optional(),
  gender: z.enum(["male", "female", "other"]),
  bloodGroup: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .optional(),
  maritalStatus: z
    .enum(["single", "married", "divorced", "widowed"])
    .optional(),
  occupation: z.string().optional(),
  phone: z.string().min(1, "Phone number is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().optional(),
  emergencyContact: z
    .object({
      name: z.string().optional(),
      relationship: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
  pastIllnesses: z.array(z.string()).optional(),
  familyHistory: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  addictions: z.array(z.string()).optional(),
  miasm: z
    .enum(["Psora", "Sycosis", "Syphilis", "Tubercular", "Mixed"])
    .optional(),
  thermalState: z.enum(["Chilly", "Hot", "Ambithermal"]).optional(),
  temperament: z
    .enum(["Nervous", "Bilious", "Sanguine", "Phlegmatic"])
    .optional(),
  constitution: z.string().optional(),
  diathesis: z.string().optional(),
  status: z.enum(["active", "inactive", "deceased"]),
});

export const updatePatientFormSchema = z
  .object({
    name: z.string().optional(),
    dateOfBirth: z.date().optional(),
    age: z.string().optional(),
    gender: z.enum(["male", "female", "other"]).optional(),
    bloodGroup: z
      .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
      .optional()
      .or(z.literal("")),
    maritalStatus: z
      .enum(["single", "married", "divorced", "widowed"])
      .optional(),
    occupation: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().optional(),
    address: z.string().optional(),
    emergencyContact: z
      .object({
        name: z.string().optional(),
        relationship: z.string().optional(),
        phone: z.string().optional(),
      })
      .optional(),
    pastIllnesses: z.array(z.string()).optional(),
    familyHistory: z.array(z.string()).optional(),
    allergies: z.array(z.string()).optional(),
    addictions: z.array(z.string()).optional(),
    miasm: z
      .enum(["Psora", "Sycosis", "Syphilis", "Tubercular", "Mixed"])
      .optional(),
    thermalState: z.enum(["Chilly", "Hot", "Ambithermal"]).optional(),
    temperament: z
      .enum(["Nervous", "Bilious", "Sanguine", "Phlegmatic"])
      .optional(),
    constitution: z.string().optional(),
    diathesis: z.string().optional(),
    status: z.enum(["active", "inactive", "deceased"]).optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided for update",
  );

const PatientValidation = {
  createPatientZodSchema,
  updatePatientZodSchema,
};

export default PatientValidation;
