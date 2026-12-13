import { SortOrder } from "mongoose";

interface IPaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: SortOrder;
}

interface IPaginationResult {
  page: number;
  skip: number;
  limit: number;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export const calculatePagination = (
  options: IPaginationOptions,
): IPaginationResult => {
  const page = boundedInteger(options.page, 1, 10_000);
  const limit = boundedInteger(options.limit, 10, 250);
  const skip = (page - 1) * limit;
  const sortBy = options.sortBy || "createdAt";
  const sortOrder = options.sortOrder || "desc";

  return {
    page,
    skip,
    limit,
    sortBy,
    sortOrder,
  };
};

export const boundedInteger = (
  value: unknown,
  fallback: number,
  max: number,
) => {
  const number = Number(value ?? fallback);
  return Number.isSafeInteger(number) && number > 0
    ? Math.min(number, max)
    : fallback;
};

export const literalSearch = (value: string) =>
  value.slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
