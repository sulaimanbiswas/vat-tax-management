import type { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export type SavedChallan = {
  revision?: number;
  _id: string;
  number: string;
  date: string;
  bank: string;
  branch?: string;
  taxType: "tds" | "vds";
  totalAmount: number;
  remarks?: string;
  records: {
    sourceRecordId: string;
    supplierName: string;
    invoiceNo: string;
    amount: number;
    deductionDate: string;
  }[];
};
export type Result<T> = {
  data: T[];
  meta: { total: number; limit: number; page: number };
};
export const money = (value: number) =>
  value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const errorMessage = (error: unknown, fallback: string) =>
  isAxiosError(error) ? error.response?.data?.message || fallback : fallback;

export const refreshChallans = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: ["challans"] }),
    client.invalidateQueries({ queryKey: ["vds-tds"] }),
    client.invalidateQueries({ queryKey: ["challan-eligible"] }),
  ]);
