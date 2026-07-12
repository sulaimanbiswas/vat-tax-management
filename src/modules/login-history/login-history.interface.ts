import { Document, Model, Types } from "mongoose";

// Login History Interface
export interface ILoginHistory extends Document {
  userId?: Types.ObjectId | string;
  email?: string;
  action: "login" | "logout" | "failed_login";
  ipAddress: string;
  browser: string;
  userAgent: string;
  os: string;
  status: "success" | "failure";
  isDeleted?: boolean;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Model Type
export type LoginHistoryModel = Model<ILoginHistory, Record<string, unknown>>;

// Filters Interface
export interface ILoginHistoryFilters {
  searchTerm?: string;
  userId?: string;
  ipAddress?: string;
  browser?: string;
  os?: string;
  action?: "login" | "logout" | "failed_login";
  status?: "success" | "failure";
  createdAt?: Date;
  updatedAt?: Date;
}

// Create Payload
export interface ICreateLoginHistoryPayload {
  userId?: Types.ObjectId | string;
  email?: string;
  action: "login" | "logout" | "failed_login";
  ipAddress: string;
  browser: string;
  userAgent: string;
  os: string;
  status: "success" | "failure";
}

// Edit Payload
export interface IEditLoginHistoryPayload {
  action?: "login" | "logout" | "failed_login";
  ipAddress?: string;
  browser?: string;
  userAgent?: string;
  os?: string;
  status?: "success" | "failure";
  updatedBy?: Types.ObjectId;
}
