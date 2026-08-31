import { Document, Model, Types } from "mongoose";

// Activity Log Interface
export interface IActivityLog extends Document {
  userId?: Types.ObjectId | string;
  action: string;
  method: string;
  endpoint: string;
  ipAddress: string;
  browser: string;
  device: string;
  userAgent: string;
  os: string;
  statusCode: number;
  status: "success" | "failure";
  createdAt?: Date;
  updatedAt?: Date;
}

// Model Type
export type ActivityLogModel = Model<IActivityLog, Record<string, unknown>>;

// Filters Interface
export interface IActivityLogFilters {
  searchTerm?: string;
  userId?: string;
  ipAddress?: string;
  browser?: string;
  os?: string;
  action?: string;
  status?: "success" | "failure";
  createdAt?: Date;
  updatedAt?: Date;
  startDate?: string;
  endDate?: string;
}

// Create Payload
export interface ICreateActivityLogPayload {
  userId?: Types.ObjectId | string;
  endpoint: string;
  method: string;
  action: string;
  ipAddress: string;
  browser: string;
  device: string;
  userAgent: string;
  os: string;
  status: "success" | "failure";
  statusCode: number;
}
