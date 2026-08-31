import { model, Model, models, Query, Schema } from "mongoose";
import { ILoginHistory, LoginHistoryModel } from "./login-history.interface";

const LoginHistorySchema: Schema<ILoginHistory> = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    action: {
      type: String,
      enum: ["login", "logout", "failed_login"],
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
    status: {
      type: String,
      enum: ["success", "failure"],
      default: "success",
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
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
LoginHistorySchema.pre(
  /^find/,
  function (this: Query<ILoginHistory, ILoginHistory>) {
    if (this.getOptions().skipIsDeleted) {
      return;
    }

    this.find({ isDeleted: { $ne: true } });
  },
);

// Indexes for faster querying
LoginHistorySchema.index({ userId: 1 });
LoginHistorySchema.index({ email: 1 });
LoginHistorySchema.index({ action: 1, status: 1 });
LoginHistorySchema.index({ isDeleted: 1 });

const LoginHistory =
  (models.LoginHistory as Model<ILoginHistory, LoginHistoryModel>) ||
  model<ILoginHistory, LoginHistoryModel>("LoginHistory", LoginHistorySchema);

export default LoginHistory;
