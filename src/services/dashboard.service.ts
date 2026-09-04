import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";

export interface DashboardSummary {
  generatedAt: string;
  period: {
    label: string;
    start: string;
    end: string;
    completion: number;
    records: number;
    openRecords: number;
    finalizedRecords: number;
  };
  totals: {
    records: number;
    invoiceAmount: number;
    vdsAmount: number;
    tdsAmount: number;
    netPayableAmount: number;
    draft: number;
    finalized: number;
    cancelled: number;
    activeSuppliers: number;
    generatedDocuments: number;
  };
  previousPeriod: {
    records: number;
    invoiceAmount: number;
    vdsAmount: number;
    tdsAmount: number;
  };
  reviewQueue: Array<{
    id: string;
    supplierName: string;
    invoiceNo: string;
    invoiceDate: string;
    vdsAmount: number;
    tdsAmount: number;
    status: "draft" | "finalized" | "cancelled";
    owner: string;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    endpoint: string;
    method: string;
    status: "success" | "failure";
    statusCode: number;
    createdAt: string;
    user: string;
  }>;
  access: {
    vdsTds: boolean;
    suppliers: boolean;
    documents: boolean;
    activity: boolean;
  };
}

export const fetchDashboardSummary = async () => {
  const response = await api.get<IApiResponse<DashboardSummary>>("/dashboard");
  return response.data.data;
};
