import { Document, model, Model, models, Query, Schema } from "mongoose";
import { IUser, UserModel } from "./user.interface";
import slugify from "slugify";
import ENV from "@/config/env";
import bcrypt from "bcryptjs";

const UserSchema: Schema<IUser> = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
    },
    role: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    type: {
      type: String,
      enum: ["admin", "staff"],
      required: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },
    address: {
      type: String,
    },
    profileImage: {
      // type: Schema.Types.ObjectId,
      type: String,
      // ref: "Media",
    },
    joinDate: {
      type: Date,
    },
    designation: {
      type: String,
    },
    withholdingId: { type: String, trim: true },
    signatureUrl: String,
    sealUrl: String,
    passwordChangedAt: {
      type: Date,
    },
    refreshToken: {
      type: String,
      select: false,
      index: { sparse: true },
    },
    sessionId: { type: String, select: false },
    refreshTokenExpiry: { type: Date, select: false },
    resetPasswordOtp: {
      type: String,
      select: false,
    },
    resetPasswordOtpExpiry: {
      type: Date,
      select: false,
    },
    loginOtpDigest: { type: String, select: false },
    loginOtpExpiry: { type: Date, select: false },
    emailChangeOtpDigest: { type: String, select: false },
    emailChangeOtpExpiry: { type: Date, select: false },
    status: {
      type: String,
      enum: [
        "active",
        "inactive",
        "suspended",
        "retained",
        "terminated",
        "resigned",
        "onLeave",
        "retired",
      ],
      default: "active",
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
    lastLogin: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    deletedBy: {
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

UserSchema.pre("validate", async function () {
  const user = this as IUser & { isNew: boolean };

  if (!user.isNew || user.username) {
    return;
  }

  try {
    const baseSlug = slugify(user.name, {
      lower: true,
      strict: true,
      replacement: "",
      remove: /[*+~.()'"!:@-]/g,
    });

    const regex = new RegExp(`^${baseSlug}([0-9]+)?$`, "i");
    const existingUsers = await (user.constructor as Model<IUser>).find(
      { username: regex },
      { username: 1 },
    );

    if (existingUsers.length === 0) {
      user.username = baseSlug;
    } else {
      let maxCounter = 0;
      existingUsers.forEach((u) => {
        const numericPart = u.username.slice(baseSlug.length);
        if (numericPart) {
          const count = parseInt(numericPart, 10);
          if (!isNaN(count) && count > maxCounter) maxCounter = count;
        }
      });
      user.username = `${baseSlug}${maxCounter + 1}`;
    }
  } catch (error) {
    throw new Error("Error generating username: " + (error as Error).message);
  }
});

UserSchema.pre("save", async function () {
  const user = this as IUser & Document;

  if (!user.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(
    ENV.BCRYPT_SALT_ROUNDS ? parseInt(ENV.BCRYPT_SALT_ROUNDS, 10) : 10,
  );
  user.password = await bcrypt.hash(user.password, salt);
});

// Query Middleware: Hide soft-deleted users
UserSchema.pre(/^find/, function (this: Query<IUser, IUser>) {
  if (this.getOptions().skipIsDeleted) {
    return;
  }

  this.find({ isDeleted: { $ne: true } });
});

const User =
  (models.User as Model<IUser, UserModel>) ||
  model<IUser, UserModel>("User", UserSchema);

if (!User.schema.path("signatureUrl")) {
  User.schema.add({
    withholdingId: String,
    signatureUrl: String,
    sealUrl: String,
  });
  User.recompileSchema();
}

export default User;
