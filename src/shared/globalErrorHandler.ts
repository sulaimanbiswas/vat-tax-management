import { ApiError } from "@/errors/api-error";
import { sendErrorResponse } from "./sendResponse";
import { ZodError } from "zod";
import { randomUUID } from "node:crypto";

export const globalErrorHandler = (error: any) => {
  if (
    error?.code === 20 &&
    typeof error.message === "string" &&
    error.message.startsWith(
      "Transaction numbers are only allowed on a replica set member or mongos",
    )
  ) {
    return sendErrorResponse({
      statusCode: 503,
      success: false,
      message:
        "Saving challan changes requires a MongoDB replica set or sharded cluster. Check the database setup.",
    });
  }

  let statusCode = 500;
  let message = "Something went wrong!";
  let errorDetails: unknown = null;

  // Custom API Error
  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    if (statusCode < 500) message = error.message;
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
    message = "A record with the same unique fields already exists.";
  }
  // Mongoose Validation Error
  else if (error?.name === "ValidationError") {
    statusCode = 400;
    message = "Database Validation Error!";
    errorDetails = Object.values(error.errors).map((el: any) => ({
      field: el.path,
      message: "Invalid field value",
    }));
  }
  // Mongoose Cast Error
  else if (error?.name === "CastError") {
    statusCode = 400;
    message = "Invalid field format.";
  }
  // Handle other generic errors
  if (statusCode >= 500) {
    const errorId = randomUUID();
    console.error("API request failed", {
      errorId,
      type: error instanceof Error ? error.name : "Unknown",
    });
    message = `Something went wrong. Reference: ${errorId}`;
  }

  return sendErrorResponse({
    statusCode,
    success: false,
    message,
    error: errorDetails,
  });
};
