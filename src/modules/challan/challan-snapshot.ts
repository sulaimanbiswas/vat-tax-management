export interface ChallanSource {
  _id: unknown;
  taxType: string;
  number: string;
  date: string;
  bank: string;
  branch?: string;
  economicCode?: string;
  paymentMethod?: string;
  paymentReference?: string;
  totalAmount: number;
  remarks?: string;
  records: Array<{
    sourceRecordId: unknown;
    amount: number;
    deductionDate: string;
  }>;
}
export interface ChallanSnapshot {
  challanId: string;
  number: string;
  date: string;
  bank: string;
  branch?: string;
  economicCode?: string;
  paymentMethod?: string;
  paymentReference?: string;
  totalAmount: number;
  certificateAmount: number;
  remarks?: string;
}
export function snapshotChallans(
  challans: ChallanSource[],
  sourceIds: string[],
  taxType: string,
): ChallanSnapshot[] {
  const selected = new Set(sourceIds);
  return challans
    .filter((challan) => challan.taxType === taxType)
    .flatMap((challan) => {
      const amount = challan.records
        .filter((row) => selected.has(String(row.sourceRecordId)))
        .reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
      return amount
        ? [
            {
              challanId: String(challan._id),
              number: challan.number,
              date: challan.date,
              bank: challan.bank,
              branch: challan.branch,
              economicCode: challan.economicCode,
              paymentMethod: challan.paymentMethod,
              paymentReference: challan.paymentReference,
              totalAmount: challan.totalAmount,
              certificateAmount: amount / 100,
              remarks: challan.remarks,
            },
          ]
        : [];
    });
}
