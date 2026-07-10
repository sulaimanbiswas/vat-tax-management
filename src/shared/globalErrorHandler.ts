import { ApiError } from "@/errors/api-error";
import { sendErrorResponse } from "./sendResponse";
import { ZodError } from "zod";

export const globalErrorHandler = (error: any) => {
  let statusCode = 500;
  let message = "Something went wrong!";
  let errorDetails: any = error;

  // Custom API Error
  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
    errorDetails = [{ path: "", message: error.message }];
  }
  // Zod Validation Error
  else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation Failed! Please check your input data.";
    errorDetails = error.issues.map((issue) => ({
      field: issue.path[issue.path.length - 1],
      message: issue.message,
    }));
  }
  // Mongoose Duplicate Key Error
  else if (error?.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyValue)[0];
    const value = error.keyValue[field];
    message = `Duplicate Entry! The ${field} '${value}' already exists.`;
    errorDetails = null;
  }
  // Mongoose Validation Error
  else if (error?.name === "ValidationError") {
    statusCode = 400;
    message = "Database Validation Error!";
    errorDetails = Object.values(error.errors).map((el: any) => ({
      field: el.path,
      message: el.message,
    }));
  }
  // Mongoose Cast Error
  else if (error?.name === "CastError") {
    statusCode = 400;
    message = `Invalid ID format! The provided value for '${error.path}' is not valid.`;
    errorDetails = null;
  }
  // Handle other generic errors
  else if (error instanceof Error) {
    message = error.message;
  }

  const finalErrorPayload = Array.isArray(errorDetails)
    ? errorDetails
    : errorDetails?.name
      ? errorDetails
      : null;

  return sendErrorResponse({
    statusCode,
    success: false,
    message,
    error: finalErrorPayload,
  });
};
