import { Model, Types } from "mongoose";

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  role: Types.ObjectId[];

  gender: "male" | "female" | "other";
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  address?: string;
  profileImage?: Types.ObjectId;

  designation?: string;
  degrees?: string[];
  registrationNo?: string;
  experienceYears?: number;
  consultationFee?: number;

  passwordChangedAt?: Date;
  refreshToken?: string;
  accessToken?: string;
  resetPasswordOtp?: string;
  resetPasswordOtpExpiry?: Date;

  status: "active" | "inactive";
  isDeleted?: boolean;
  lastLogin?: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Model Type
export type UserModel = Model<IUser, Record<string, unknown>>;

export interface ICreateUserPayload {
  name: string;
  username?: string;
  email: string;
  password?: string;
  role: string;
  contactNo: string;
  gender: "male" | "female" | "other";
  bloodGroup?: string;
  address?: string;
  designation?: string;
  degrees?: string[];
  registrationNo?: string;
  experienceYears?: number;
  consultationFee?: number;
}
