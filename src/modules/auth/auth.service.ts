import userServices from "../user/user.service";
import { ILoginPayload } from "./auth.interface";
import bcrypt from "bcryptjs";
import { ApiError } from "@/errors/api-error";
import ENV from "@/config/env";
import jwt, { JwtPayload } from "jsonwebtoken";
import User from "../user/user.model";
import {
  activeRolePopulate,
  userDefaultPopulateFields,
  userDefaultSelectFields,
} from "../user/user.constants";
import { IGenericResponse } from "@/interface/response";
import { IUser } from "../user/user.interface";
import { getResetPasswordEmailTemplate } from "@/emails/reset-password-email";
import { sendEmail } from "@/helpers/sendEmail";
import loginHistoryServices from "../login-history/login-history.service";
import { profileSchema, changePasswordSchema } from "./account.validation";

const loginUser = async (payload: ILoginPayload, trackingInfo: any) => {
  const { identifier, password } = payload;

  let user;

  try {
    user = await userServices.getUserByIdentifier(identifier);
  } catch (error: unknown) {
    await loginHistoryServices.createLoginHistory({
      email: identifier,
      action: "failed_login",
      ...trackingInfo,
      status: "failure",
    });
    throw new ApiError(
      403,
      "Invalid credentials" +
        (error instanceof Error ? `: ${error.message}` : ""),
    );
  }

  const isPasswordMatched = await bcrypt.compare(password, user.password);

  if (!isPasswordMatched) {
    await loginHistoryServices.createLoginHistory({
      userId: (user as any)._id,
      email: user.email,
      action: "failed_login",
      ...trackingInfo,
      status: "failure",
    });
    throw new ApiError(403, "Invalid credentials");
  }

  await loginHistoryServices.createLoginHistory({
    userId: (user as any)._id,
    email: user.email,
    action: "login",
    ...trackingInfo,
    status: "success",
  });

  const jwtPayload = {
    userId: (user as any)._id,
    email: user.email,
    role: user.role,
    type: user.type,
  };

  const accessExpiresIn = Number(ENV.JWT_ACCESS_TOKEN_EXPIRES_IN) || 900;
  const refreshExpiresIn = Number(ENV.JWT_REFRESH_TOKEN_EXPIRES_IN) || 604800;

  const accessToken = jwt.sign(jwtPayload, ENV.JWT_ACCESS_TOKEN_SECRET!, {
    expiresIn: accessExpiresIn,
  });

  const refreshToken = jwt.sign(jwtPayload, ENV.JWT_REFRESH_TOKEN_SECRET!, {
    expiresIn: refreshExpiresIn,
  });

  await User.findByIdAndUpdate((user as any)._id, { refreshToken });

  const userObject =
    typeof (user as any).toObject === "function"
      ? (user as any).toObject()
      : { ...user };

  delete userObject.password;
  delete userObject.refreshToken;

  return {
    user: userObject,
    accessToken,
    refreshToken,
  };
};

const logoutUser = async (refreshToken: string, trackingInfo: any) => {
  const result = await User.findOneAndUpdate(
    { refreshToken },
    { refreshToken: null },
    { returnDocument: "before" },
  );

  if (result) {
    await loginHistoryServices.createLoginHistory({
      userId: result._id,
      email: result.email,
      action: "logout",
      ...trackingInfo,
      status: "success",
    });
  }

  return result;
};

const getMe = async (userId: string): Promise<IGenericResponse<IUser>> => {
  const result = await User.findById(userId)
    .populate(userDefaultPopulateFields)
    .populate(activeRolePopulate)
    .select(userDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "User not found");
  }

  if (result.isDeleted) {
    throw new ApiError(403, "Your account has been deleted");
  }

  if (result.status !== "active") {
    switch (result.status) {
      case "suspended":
        throw new ApiError(403, "Your account is suspended");
      case "terminated":
        throw new ApiError(403, "Your account is terminated");
      case "resigned":
        throw new ApiError(403, "Your account is resigned");
      case "onLeave":
        throw new ApiError(403, "Your account is currently on leave");
      case "retired":
        throw new ApiError(403, "Your account is retired");
      case "inactive":
        throw new ApiError(403, "Your account is not active");
      default:
        throw new ApiError(403, "Access denied due to account status");
    }
  }

  return {
    data: result,
  };
};

const forgotPassword = async (email: string) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(404, "User not found with this email");
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

  user.resetPasswordOtp = otp;
  user.resetPasswordOtpExpiry = otpExpires;
  await user.save({ validateBeforeSave: false });

  const emailHtml = getResetPasswordEmailTemplate({
    otp,
    userName: user.username || "User",
  });

  try {
    await sendEmail(user.email, "Your Password Reset OTP", emailHtml);
  } catch (error) {
    user.resetPasswordOtp = undefined;
    user.resetPasswordOtpExpiry = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError(
      500,
      "There was an error sending the email. Try again later." +
        (error instanceof Error ? `: ${error.message}` : ""),
    );
  }

  return null;
};

const resetPassword = async (payload: any) => {
  const { email, otp, newPassword } = payload;

  const user = await User.findOne({
    email,
    resetPasswordOtp: otp,
    resetPasswordOtpExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, "Invalid or expired OTP");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  user.password = hashedPassword;
  user.resetPasswordOtp = undefined;
  user.resetPasswordOtpExpiry = undefined;
  user.passwordChangedAt = new Date();

  await user.save();

  return null;
};

const refreshToken = async (refreshToken: string) => {
  let decoded: JwtPayload;

  try {
    decoded = jwt.verify(
      refreshToken,
      ENV.JWT_REFRESH_TOKEN_SECRET!,
    ) as JwtPayload;
  } catch (error) {
    throw new ApiError(
      401,
      "Invalid or expired refresh token. Please login again." +
        (error instanceof Error ? `: ${error.message}` : ""),
    );
  }

  const user = await User.findById(decoded.userId)
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" ") + " refreshToken")
    .lean();

  if (!user) {
    throw new ApiError(404, "User does not exist.");
  }

  if (user.refreshToken !== refreshToken) {
    throw new ApiError(
      401,
      "Refresh token does not match. Please login again.",
    );
  }

  const jwtPayload = {
    userId: (user as any)._id,
    email: user.email,
    role: user.role,
    type: user.type,
  };

  const accessExpiresIn = Number(ENV.JWT_ACCESS_TOKEN_EXPIRES_IN) || 900;

  const accessToken = jwt.sign(jwtPayload, ENV.JWT_ACCESS_TOKEN_SECRET!, {
    expiresIn: accessExpiresIn,
  });

  return {
    accessToken,
  };
};

const updateProfile = async (userId: string, body: unknown) => {
  const payload = profileSchema.parse(body);
  await getMe(userId);
  const duplicate = await User.exists({
    email: payload.email,
    _id: { $ne: userId },
  });
  if (duplicate)
    throw new ApiError(409, "This email address is already in use");
  await User.findOneAndUpdate(
    { _id: userId, status: "active" },
    { $set: { ...payload, updatedBy: userId } },
    { runValidators: true },
  );
  return getMe(userId);
};

const changePassword = async (userId: string, body: unknown) => {
  const payload = changePasswordSchema.parse(body);
  const user = await User.findOne({ _id: userId, status: "active" }).select(
    "+password",
  );
  if (!user) throw new ApiError(403, "Your account is not active");
  if (!(await bcrypt.compare(payload.currentPassword, user.password))) {
    throw new ApiError(400, "Current password is incorrect");
  }
  const password = await bcrypt.hash(payload.newPassword, 12);
  // Compare the original hash as well to prevent concurrent password changes.
  const result = await User.updateOne(
    {
      _id: userId,
      password: user.password,
      status: "active",
      isDeleted: { $ne: true },
    },
    {
      $set: { password, passwordChangedAt: new Date(), updatedBy: userId },
      $unset: { resetPasswordOtp: 1, resetPasswordOtpExpiry: 1 },
    },
  );
  if (!result.modifiedCount)
    throw new ApiError(409, "Account changed. Please try again.");
};

const authServices = {
  updateProfile,
  changePassword,
  loginUser,
  logoutUser,
  getMe,
  forgotPassword,
  resetPassword,
  refreshToken,
};

export default authServices;
