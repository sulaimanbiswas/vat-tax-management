import { Model, Types, Document } from "mongoose";

export interface IPatient extends Document {
  patientId: string;

  // Personal Information
  name: string;
  dateOfBirth?: Date;
  age?: number;
  gender: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  maritalStatus?: "single" | "married" | "divorced" | "widowed";
  occupation?: string;

  // Contact Information
  phone: string;
  email?: string;
  address?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };

  // Medical Information
  pastIllnesses?: string[];
  familyHistory?: string[];
  allergies?: string[];
  addictions?: string[];

  // Homeopathic Information
  miasm?: "Psora" | "Sycosis" | "Syphilis" | "Tubercular" | "Mixed";
  thermalState?: "Chilly" | "Hot" | "Ambithermal";
  temperament?: "Nervous" | "Bilious" | "Sanguine" | "Phlegmatic";
  constitution?: string;
  diathesis?: string;

  // Administrative Information
  status: "active" | "inactive" | "deceased";
  isDeleted?: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Model Type
export type PatientModel = Model<IPatient, Record<string, unknown>>;

export interface ICreatePatientPayload {
  // Personal Information
  name: string;
  dateOfBirth?: Date;
  age?: number;
  gender: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  maritalStatus?: "single" | "married" | "divorced" | "widowed";
  occupation?: string;

  // Contact Information
  phone: string;
  email?: string;
  address?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };

  // Medical Information
  pastIllnesses?: string[];
  familyHistory?: string[];
  allergies?: string[];
  addictions?: string[];

  // Homeopathic Information
  miasm?: "Psora" | "Sycosis" | "Syphilis" | "Tubercular" | "Mixed";
  thermalState?: "Chilly" | "Hot" | "Ambithermal";
  temperament?: "Nervous" | "Bilious" | "Sanguine" | "Phlegmatic";
  constitution?: string;
  diathesis?: string;

  // Administrative Information
  status: "active" | "inactive" | "deceased";
}

export interface IEditPatientPayload {
  // Personal Information
  name?: string;
  dateOfBirth?: Date;
  age?: number;
  gender?: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  maritalStatus?: "single" | "married" | "divorced" | "widowed";
  occupation?: string;

  // Contact Information
  phone?: string;
  email?: string;
  address?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };

  // Medical Information
  pastIllnesses?: string[];
  familyHistory?: string[];
  allergies?: string[];
  addictions?: string[];

  // Homeopathic Information
  miasm?: "Psora" | "Sycosis" | "Syphilis" | "Tubercular" | "Mixed";
  thermalState?: "Chilly" | "Hot" | "Ambithermal";
  temperament?: "Nervous" | "Bilious" | "Sanguine" | "Phlegmatic";
  constitution?: string;
  diathesis?: string;

  // Administrative Information
  status?: "active" | "inactive" | "deceased";
}

export interface IPatientFilters {
  searchTerm?: string;
  status?: "active" | "inactive" | "deceased";
  gender?: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
}
