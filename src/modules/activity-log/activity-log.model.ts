import { model, Model, models, Query, Schema } from "mongoose";
import { IActivityLog, ActivityLogModel } from "./activity-log.interface";

const ActivityLogSchema: Schema<IActivityLog> = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    action: {
      type: String,
      required: true,
    },
    method: {
      type: String,
      required: true,
    },
    endpoint: {
      type: String,
      required: true,
    },
    ipAddress: {
      type: String,
      required: true,
    },
    browser: {
      type: String,
      required: true,
    },
    device: {
      type: String,
      required: true,
      default: "Unknown device",
    },
    userAgent: {
      type: String,
      required: true,
    },
    os: {
      type: String,
      required: true,
    },
    statusCode: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["success", "failure"],
      default: "success",
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
    },
  },
);

// Query Middleware: Hide soft-deleted roles
ActivityLogSchema.pre(
  /^find/,
  function (this: Query<IActivityLog, IActivityLog>) {
    if (this.getOptions().skipIsDeleted) {
      return;
    }

    this.find({ isDeleted: { $ne: true } });
  },
);

// Indexes for faster querying
ActivityLogSchema.index({ userId: 1 });
ActivityLogSchema.index({ endpoint: 1 });
ActivityLogSchema.index({ action: 1, status: 1 });
ActivityLogSchema.index({ isDeleted: 1 });

const ActivityLog =
  (models.ActivityLog as Model<IActivityLog, ActivityLogModel>) ||
  model<IActivityLog, ActivityLogModel>("ActivityLog", ActivityLogSchema);

export default ActivityLog;
