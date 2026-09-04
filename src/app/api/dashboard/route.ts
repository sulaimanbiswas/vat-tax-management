import { Types } from "mongoose";
import { NextRequest } from "next/server";
import dbConnect from "@/config/dbConnect";
import ENV from "@/config/env";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { createDateInTimezone } from "@/helpers/date-time";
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

const roundCurrency = (value: unknown) =>
  Number(Number(value || 0).toFixed(2));

const normalizeTotals = (value: Record<string, unknown> | undefined) => ({
  records: Number(value?.records || 0),
  invoiceAmount: roundCurrency(value?.invoiceAmount),
  vdsAmount: roundCurrency(value?.vdsAmount),
  tdsAmount: roundCurrency(value?.tdsAmount),
  netPayableAmount: roundCurrency(value?.netPayableAmount),
  draft: Number(value?.draft || 0),
  finalized: Number(value?.finalized || 0),
  cancelled: Number(value?.cancelled || 0),
});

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
    [
      PERMISSIONS.READ_ALL_TAX_DOCUMENT,
      PERMISSIONS.READ_OWN_TAX_DOCUMENT,
      PERMISSIONS.READ_ALL_VDS_TDS,
      PERMISSIONS.READ_OWN_VDS_TDS,
    ],
    false,
  );
  const canReadAllDocuments = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_TAX_DOCUMENT, PERMISSIONS.READ_ALL_VDS_TDS],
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
  const zonedDateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ENV.TIMEZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const currentYear = Number(
    zonedDateParts.find((part) => part.type === "year")?.value,
  );
  const currentMonth = Number(
    zonedDateParts.find((part) => part.type === "month")?.value,
  );
  const previousYear = currentMonth === 1 ? currentYear - 1 : currentYear;
  const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;
  const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
  const monthStart = (year: number, month: number) =>
    createDateInTimezone(
      `${year}-${String(month).padStart(2, "0")}-01`,
      false,
      ENV.TIMEZONE,
    );
  const periodStart = monthStart(currentYear, currentMonth);
  const periodEnd = monthStart(nextYear, nextMonth);
  const previousStart = monthStart(previousYear, previousMonth);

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

  const allTimeMatch = {
    isDeleted: { $ne: true },
    ...vdsScope,
  };

  const totalsGroup = {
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
  };

  const totalsPromise = canReadVds
    ? VdsTds.aggregate([{ $match: allTimeMatch }, { $group: totalsGroup }])
    : Promise.resolve([]);

  const currentTotalsPromise = canReadVds
    ? VdsTds.aggregate([{ $match: periodMatch }, { $group: totalsGroup }])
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
    currentTotalsResult,
    previousTotalsResult,
    activeSuppliers,
    generatedDocuments,
    reviewQueue,
    recentActivity,
  ] = await Promise.all([
    totalsPromise,
    currentTotalsPromise,
    previousTotalsPromise,
    suppliersPromise,
    documentsPromise,
    reviewQueuePromise,
    activityPromise,
  ]);

  const totals = normalizeTotals(totalsResult[0]);
  const currentTotals = normalizeTotals(currentTotalsResult[0]);
  const previousResult = previousTotalsResult[0];
  const previousTotals = {
    records: Number(previousResult?.records || 0),
    invoiceAmount: roundCurrency(previousResult?.invoiceAmount),
    vdsAmount: roundCurrency(previousResult?.vdsAmount),
    tdsAmount: roundCurrency(previousResult?.tdsAmount),
  };
  const reviewableRecords = currentTotals.draft + currentTotals.finalized;
  const completion = reviewableRecords
    ? Math.round((currentTotals.finalized / reviewableRecords) * 100)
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
          timeZone: ENV.TIMEZONE,
        }).format(now),
        start: periodStart.toISOString(),
        end: periodEnd.toISOString(),
        completion,
        records: currentTotals.records,
        openRecords: currentTotals.draft,
        finalizedRecords: currentTotals.finalized,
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
