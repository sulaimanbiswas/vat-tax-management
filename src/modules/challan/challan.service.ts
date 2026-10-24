import mongoose, { type ClientSession } from "mongoose";
import { ApiError } from "@/errors/api-error";
import VdsTds from "@/modules/vds-tds/vds-tds.model";
import Challan from "./challan.model";
import type { CreateChallan } from "./challan.validation";

export async function createChallan(
  payload: CreateChallan,
  userId: string,
  canReadAll: boolean,
  editing?: { id: string; revision: number },
) {
  await Challan.init();
  try {
    return await mongoose.connection.transaction(async (session) => {
      const existing = editing
        ? await Challan.findOne({
            _id: editing.id,
            ...(canReadAll ? {} : { createdBy: userId }),
          })
            .session(session)
            .lean()
        : null;
      if (editing && !existing) throw new ApiError(404, "Challan not found");
      if (editing && (existing?.revision || 0) !== editing.revision)
        throw new ApiError(
          409,
          "This challan has changed. Reload before editing",
        );
      const records = await VdsTds.find({
        _id: { $in: payload.records.map((row) => row.sourceRecordId) },
        status: "finalized",
        ...(canReadAll ? {} : { createdBy: userId }),
      })
        .session(session)
        .lean();
      if (records.length !== payload.records.length)
        throw new ApiError(
          400,
          "Select accessible, finalized assessments only",
        );
      const field = payload.taxType === "tds" ? "tdsAmount" : "vdsAmount";
      const allocations = payload.records.map((row) => {
        const record = records.find(
          (record) => String(record._id) === row.sourceRecordId,
        )!;
        const amount = Number(record[field] || 0);
        if (!Number.isFinite(amount) || amount <= 0)
          throw new ApiError(
            400,
            `Assessment ${record.invoiceNo || record._id} has no ${payload.taxType.toUpperCase()} payable`,
          );
        const deductionDate = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Dhaka",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(record.createdAt));
        if (deductionDate > payload.date)
          throw new ApiError(
            400,
            "Deposit date cannot be before the assessment creation date",
          );
        return {
          ...row,
          deductionDate,
          amount,
          supplierName: record.supplierName,
          invoiceNo: record.invoiceNo || "",
        };
      });
      const allocated = allocations.reduce(
        (sum, row) => sum + Math.round(row.amount * 100),
        0,
      );
      if (allocated > Math.round(payload.totalAmount * 100))
        throw new ApiError(
          400,
          "Linked deductions exceed the challan's total deposited amount",
        );
      // Writing the source documents in the transaction serializes concurrent edits.
      const locked = await VdsTds.updateMany(
        {
          _id: { $in: records.map((row) => row._id) },
          status: "finalized",
          isDeleted: { $ne: true },
        },
        { $set: { challanLocked: true }, $inc: { __v: 1 } },
        { session },
      );
      if (locked.matchedCount !== records.length)
        throw new ApiError(409, "Assessments changed; reload and try again");
      let result;
      if (editing && existing) {
        result = await Challan.findOneAndUpdate(
          revisionFilter(editing.id, editing.revision),
          {
            $set: {
              ...payload,
              paymentMethod: "a-challan",
              records: allocations,
              updatedBy: userId,
            },
            $unset: { economicCode: 1, paymentReference: 1 },
            $inc: { revision: 1 },
          },
          { session, returnDocument: "after", runValidators: true },
        );
        if (!result)
          throw new ApiError(
            409,
            "This challan has changed. Reload before editing",
          );
        await refreshSourceLocks(
          existing.records.map((row) => row.sourceRecordId),
          session,
        );
      } else {
        [result] = await Challan.create(
          [
            {
              ...payload,
              paymentMethod: "a-challan",
              records: allocations,
              createdBy: userId,
            },
          ],
          { session },
        );
      }
      return result;
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000)
      throw new ApiError(
        409,
        "This challan or a selected assessment's tax deposit is already recorded",
      );
    throw error;
  }
}

const revisionFilter = (id: string, revision: number) => ({
  _id: id,
  ...(revision === 0
    ? { $or: [{ revision: 0 }, { revision: { $exists: false } }] }
    : { revision }),
});

// Touch old sources even when still linked, so concurrent deposits cannot race
// with releasing locks. Certificate snapshots are intentionally never updated.
async function refreshSourceLocks(
  ids: mongoose.Types.ObjectId[],
  session: ClientSession,
) {
  const linked = await Challan.distinct("records.sourceRecordId", {
    "records.sourceRecordId": { $in: ids },
  }).session(session);
  const linkedIds = new Set(linked.map(String));
  for (const locked of [true, false]) {
    const group = ids.filter((id) => linkedIds.has(String(id)) === locked);
    if (group.length)
      await VdsTds.updateMany(
        { _id: { $in: group } },
        { $set: { challanLocked: locked }, $inc: { __v: 1 } },
        { session },
      );
  }
}

export async function deleteChallan(
  id: string,
  revision: number,
  userId: string,
  canReadAll: boolean,
) {
  return mongoose.connection.transaction(async (session) => {
    const existing = await Challan.findOne({
      _id: id,
      ...(canReadAll ? {} : { createdBy: userId }),
    })
      .session(session)
      .lean();
    if (!existing) throw new ApiError(404, "Challan not found");
    const result = await Challan.findOneAndDelete(
      {
        ...revisionFilter(id, revision),
        ...(canReadAll ? {} : { createdBy: userId }),
      },
      { session },
    );
    if (!result)
      throw new ApiError(
        409,
        "This challan has changed. Reload before deleting",
      );
    await refreshSourceLocks(
      existing.records.map((row) => row.sourceRecordId),
      session,
    );
    return { _id: result._id };
  });
}
