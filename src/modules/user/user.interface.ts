import { Model, Types } from "mongoose";

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  role: Types.ObjectId;
  type: "admin" | "staff";

  gender: "male" | "female" | "other";
  address?: string;
  profileImage?: string;

  joinDate?: Date;
  designation?: string;
  withholdingId?: string;
  signatureUrl?: string;
  sealUrl?: string;

  passwordChangedAt?: Date;
  refreshToken?: string;
  sessionId?: string;
  refreshTokenExpiry?: Date;
  resetPasswordOtp?: string;
  resetPasswordOtpExpiry?: Date;
  loginOtpDigest?: string;
  loginOtpExpiry?: Date;
  emailChangeOtpDigest?: string;
  emailChangeOtpExpiry?: Date;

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
  address?: string;
  profileImage?: string;
  designation?: string;
  withholdingId?: string;
  signatureUrl?: string;
  sealUrl?: string;
}

export interface IEditUserPayload {
  type?: "admin" | "staff";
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
  withholdingId?: string;
  signatureUrl?: string;
  sealUrl?: string;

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
  designation?: string;
}
