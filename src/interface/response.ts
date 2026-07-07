export interface IApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
  data: T;
}

export interface IErrorResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  error?: T;
}

export interface IValidationErrorResponse {
  statusCode: number;
  success: boolean;
  message: string;
  errors: {
    field: string;
    message: string;
  }[];
}

export interface IGenericResponse<T> {
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
  data?: T;
}

export interface IGenericErrorMessage {
  message: string;
  path: string | number;
}

export interface IGenericErrorResponse {
  statusCode: number;
  success: boolean;
  message: IGenericErrorMessage[] | string;
  error?: {
    name: string;
    message: string;
    stack?: string;
  } | null;
}

export interface IPaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
