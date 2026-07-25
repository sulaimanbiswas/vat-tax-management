import { Model, Types } from "mongoose";
import { IRole } from "../role/role.interface";

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  role: Types.ObjectId;
  type: "admin" | "staff" | "doctor";

  gender: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  address?: string;
  profileImage?: Types.ObjectId;

  joinDate?: Date;
  designation?: string;
  degrees?: string[];
  registrationNo?: string;
  experienceYears?: number;
  consultationFee?: number;

  passwordChangedAt?: Date;
  refreshToken?: string;
  resetPasswordOtp?: string;
  resetPasswordOtpExpiry?: Date;

  status:
    | "active"
    | "inactive"
    | "suspended"
    | "retained"
    | "terminated"
    | "resigned"
    | "onLeave"
    | "retired";
  isDeleted?: boolean;
  lastLogin?: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Model Type
export type UserModel = Model<IUser, Record<string, unknown>>;

export interface ICreateUserPayload {
  name: string;
  username?: string;
  email: string;
  phone: string;
  role: string;
  password?: string;
  gender: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  address?: string;
  profileImage?: string;
  designation?: string;
  degrees?: string[];
  registrationNo?: string;
  experienceYears?: number;
  consultationFee?: number;
}

export interface IEditUserPayload {
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
  role?: string;
  password?: string;
  gender?: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  address?: string;
  profileImage?: string;
  designation?: string;
  degrees?: string[];
  registrationNo?: string;
  experienceYears?: number;
  consultationFee?: number;
  status?:
    | "active"
    | "inactive"
    | "suspended"
    | "retained"
    | "terminated"
    | "resigned"
    | "onLeave"
    | "retired";
}

export interface IUserFilters {
  searchTerm?: string;
  role?: string;
  status?: string;
  gender?: string;
  bloodGroup?: string;
  designation?: string;
}
