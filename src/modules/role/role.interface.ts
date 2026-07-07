import { Document, Model, Types } from "mongoose";

// Role Interface
export interface IRole extends Document {
  name: string;
  description?: string;
  slug: string;
  permissions: string[];
  isDefault?: boolean;
  level?: number;
  status: "active" | "inactive";
  isDeleted?: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Model Type
export type RoleModel = Model<IRole, Record<string, unknown>>;

// Filters Interface
export interface IRoleFilters {
  searchTerm?: string;
  isDefault?: boolean;
  level?: number;
  status?: "active" | "inactive";
  isDeleted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Create Payload
export interface ICreateRolePayload {
  name: string;
  description?: string;
  permissions: string[];
  isDefault?: boolean;
  level?: number;
  status?: "active" | "inactive";
}

// Edit Payload
export interface IEditRolePayload {
  name?: string;
  description?: string;
  permissions?: string[];
  isDefault?: boolean;
  level?: number;
  status?: "active" | "inactive";
}

// Permission Response
export interface PermissionResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: string[];
}
