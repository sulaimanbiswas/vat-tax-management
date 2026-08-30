import { Types } from "mongoose";
import { NextRequest } from "next/server";
import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import ActivityLog from "@/modules/activity-log/activity-log.model";
import Supplier from "@/modules/supplier/supplier.model";
import TaxDocument from "@/modules/tax-document/tax-document.model";
import User from "@/modules/user/user.model";
import VdsTds from "@/modules/vds-tds/vds-tds.model";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";

const dashboardPermissions = [
  PERMISSIONS.READ_ALL_VDS_TDS,
  PERMISSIONS.READ_OWN_VDS_TDS,
  PERMISSIONS.READ_ALL_SUPPLIER,
  PERMISSIONS.READ_OWN_SUPPLIER,
  PERMISSIONS.READ_ALL_TAX_DOCUMENT,
  PERMISSIONS.READ_OWN_TAX_DOCUMENT,
  PERMISSIONS.READ_ALL_ACTIVITY_LOG,
  PERMISSIONS.READ_OWN_ACTIVITY_LOG,
];

const emptyTotals = {
  records: 0,
  invoiceAmount: 0,
  vdsAmount: 0,
  tdsAmount: 0,
  netPayableAmount: 0,
  draft: 0,
  finalized: 0,
  cancelled: 0,
};

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, dashboardPermissions);
  await dbConnect();

  const currentUserId = request.headers.get("x-user-id") || "";
  const userObjectId = Types.ObjectId.isValid(currentUserId)
    ? new Types.ObjectId(currentUserId)
    : null;

  const canReadVds = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_VDS_TDS, PERMISSIONS.READ_OWN_VDS_TDS],
    false,
  );
  const canReadAllVds = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_VDS_TDS],
    false,
  );
  const canReadSuppliers = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_SUPPLIER, PERMISSIONS.READ_OWN_SUPPLIER],
    false,
  );
  const canReadAllSuppliers = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_SUPPLIER],
    false,
  );
  const canReadDocuments = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_TAX_DOCUMENT, PERMISSIONS.READ_OWN_TAX_DOCUMENT],
    false,
  );
  const canReadAllDocuments = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_TAX_DOCUMENT],
    false,
  );
  const canReadActivity = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_ACTIVITY_LOG, PERMISSIONS.READ_OWN_ACTIVITY_LOG],
    false,
  );
  const canReadAllActivity = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_ACTIVITY_LOG],
    false,
  );

  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const ownFilter = userObjectId ? { createdBy: userObjectId } : { _id: null };
  const vdsScope = canReadAllVds ? {} : ownFilter;
  const supplierScope = canReadAllSuppliers ? {} : ownFilter;
  const documentScope = canReadAllDocuments ? {} : ownFilter;
  const activityScope = canReadAllActivity
    ? {}
    : userObjectId
      ? { userId: userObjectId }
      : { _id: null };

  const periodMatch = {
    isDeleted: { $ne: true },
    ...vdsScope,
    $expr: {
      $and: [
        {
          $gte: [{ $ifNull: ["$invoiceDate", "$createdAt"] }, periodStart],
        },
        {
          $lt: [{ $ifNull: ["$invoiceDate", "$createdAt"] }, periodEnd],
        },
      ],
    },
  };
  const previousPeriodMatch = {
    isDeleted: { $ne: true },
    ...vdsScope,
    $expr: {
      $and: [
        {
          $gte: [{ $ifNull: ["$invoiceDate", "$createdAt"] }, previousStart],
        },
        {
          $lt: [{ $ifNull: ["$invoiceDate", "$createdAt"] }, periodStart],
        },
      ],
    },
  };

  const totalsPromise = canReadVds
    ? VdsTds.aggregate([
        { $match: periodMatch },
        {
          $group: {
            _id: null,
            records: { $sum: 1 },
            invoiceAmount: { $sum: "$invoiceAmount" },
            vdsAmount: { $sum: "$vdsAmount" },
            tdsAmount: { $sum: "$tdsAmount" },
            netPayableAmount: { $sum: "$netPayableAmount" },
            draft: { $sum: { $cond: [{ $eq: ["$status", "draft"] }, 1, 0] } },
            finalized: {
              $sum: { $cond: [{ $eq: ["$status", "finalized"] }, 1, 0] },
            },
            cancelled: {
              $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
            },
          },
        },
      ])
    : Promise.resolve([]);

  const previousTotalsPromise = canReadVds
    ? VdsTds.aggregate([
        { $match: previousPeriodMatch },
        {
          $group: {
            _id: null,
            records: { $sum: 1 },
            invoiceAmount: { $sum: "$invoiceAmount" },
            vdsAmount: { $sum: "$vdsAmount" },
            tdsAmount: { $sum: "$tdsAmount" },
          },
        },
      ])
    : Promise.resolve([]);

  const suppliersPromise = canReadSuppliers
    ? Supplier.countDocuments({
        isDeleted: { $ne: true },
        status: "active",
        ...supplierScope,
      })
    : Promise.resolve(0);

  const documentsPromise = canReadDocuments
    ? TaxDocument.countDocuments({
        status: "issued",
        ...documentScope,
        issueDate: { $gte: periodStart, $lt: periodEnd },
      })
    : Promise.resolve(0);

  const reviewQueuePromise = canReadVds
    ? VdsTds.find({ ...vdsScope, status: "draft" })
        .select(
          "supplierName invoiceNo invoiceDate vdsAmount tdsAmount status createdAt createdBy",
        )
        .sort({ updatedAt: -1 })
        .limit(6)
        .populate({ path: "createdBy", model: User, select: "name" })
        .lean()
    : Promise.resolve([]);

  const activityPromise = canReadActivity
    ? ActivityLog.find(activityScope)
        .select("action endpoint method status statusCode createdAt userId")
        .sort({ createdAt: -1 })
        .limit(5)
        .populate({ path: "userId", model: User, select: "name" })
        .lean()
    : Promise.resolve([]);

  const [
    totalsResult,
    previousTotalsResult,
    activeSuppliers,
    generatedDocuments,
    reviewQueue,
    recentActivity,
  ] = await Promise.all([
    totalsPromise,
    previousTotalsPromise,
    suppliersPromise,
    documentsPromise,
    reviewQueuePromise,
    activityPromise,
  ]);

  const totals = { ...emptyTotals, ...(totalsResult[0] || {}) };
  const previousTotals = {
    records: 0,
    invoiceAmount: 0,
    vdsAmount: 0,
    tdsAmount: 0,
    ...(previousTotalsResult[0] || {}),
  };
  const reviewableRecords = totals.draft + totals.finalized;
  const completion = reviewableRecords
    ? Math.round((totals.finalized / reviewableRecords) * 100)
    : 0;

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Dashboard summary retrieved successfully",
    data: {
      generatedAt: now.toISOString(),
      period: {
        label: new Intl.DateTimeFormat("en-GB", {
          month: "long",
          year: "numeric",
        }).format(now),
        start: periodStart.toISOString(),
        end: periodEnd.toISOString(),
        completion,
        openRecords: totals.draft,
        finalizedRecords: totals.finalized,
      },
      totals: {
        ...totals,
        activeSuppliers,
        generatedDocuments,
      },
      previousPeriod: previousTotals,
      reviewQueue: reviewQueue.map((record: any) => ({
        id: String(record._id),
        supplierName: record.supplierName,
        invoiceNo: record.invoiceNo || "No invoice reference",
        invoiceDate: record.invoiceDate || record.createdAt,
        vdsAmount: record.vdsAmount || 0,
        tdsAmount: record.tdsAmount || 0,
        status: record.status,
        owner:
          record.createdBy && typeof record.createdBy === "object"
            ? record.createdBy.name
            : "Workspace member",
      })),
      recentActivity: recentActivity.map((activity: any) => ({
        id: String(activity._id),
        action: activity.action,
        endpoint: activity.endpoint,
        method: activity.method,
        status: activity.status,
        statusCode: activity.statusCode,
        createdAt: activity.createdAt,
        user:
          activity.userId && typeof activity.userId === "object"
            ? activity.userId.name
            : "System",
      })),
      access: {
        vdsTds: canReadVds,
        suppliers: canReadSuppliers,
        documents: canReadDocuments,
        activity: canReadActivity,
      },
    },
  });
});
