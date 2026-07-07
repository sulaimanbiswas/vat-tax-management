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
  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 10;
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
