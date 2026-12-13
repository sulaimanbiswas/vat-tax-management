import userServices from "../user/user.service";
import { ILoginPayload } from "./auth.interface";
import bcrypt from "bcryptjs";
import { ApiError } from "@/errors/api-error";
import ENV, {
  accessTokenLifetime,
  getAccessTokenSecret,
  refreshTokenLifetime,
} from "@/config/env";
import jwt from "jsonwebtoken";
import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
} from "node:crypto";
import { after } from "next/server";
import type { getTrackingInfo } from "@/helpers/getTrackingInfo";
import User from "../user/user.model";
import {
  activeRolePopulate,
  userDefaultPopulateFields,
  userDefaultSelectFields,
  userSessionFields,
  userVerificationFields,
} from "../user/user.constants";
import { IGenericResponse } from "@/interface/response";
import { IUser } from "../user/user.interface";
import { getResetPasswordEmailTemplate } from "@/emails/reset-password-email";
import { sendEmail } from "@/helpers/sendEmail";
import loginHistoryServices from "../login-history/login-history.service";
import { profileSchema, changePasswordSchema } from "./account.validation";
import AuthRateLimit from "./auth-rate-limit.model";

const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const otpDigest = (email: string, otp: string) =>
  createHmac("sha256", getAccessTokenSecret())
    .update(JSON.stringify([email, otp]))
    .digest("hex");

export const enforceRateLimit = async (
  key: string,
  limit: number,
  windowMs: number,
) => {
  const windowEnd = (Math.floor(Date.now() / windowMs) + 1) * windowMs;
  const _id = digest(JSON.stringify([key, windowEnd]));
  const increment = { $inc: { count: 1 } };
  const options = { returnDocument: "after" as const };
  const bucket = await AuthRateLimit.findOneAndUpdate(
    { _id },
    { ...increment, $setOnInsert: { expiresAt: new Date(windowEnd) } },
    { ...options, upsert: true },
  ).catch((error: unknown) => {
    if ((error as { code?: number }).code !== 11000) throw error;
    return AuthRateLimit.findOneAndUpdate({ _id }, increment, options);
  });
  if (!bucket || bucket.count > limit)
    throw new ApiError(429, "Too many requests. Try again later.");
};

const authWindow = 15 * 60 * 1000;
const dummyPasswordHash = bcrypt.hashSync(randomUUID(), 12);
const generateCode = () => String(randomInt(100000, 1000000));
const codeExpiry = () => new Date(Date.now() + 5 * 60 * 1000);
const signAccessToken = (
  userId: string,
  sessionId: string,
  sessionExpiry: Date,
) =>
  jwt.sign({ userId, sessionId }, getAccessTokenSecret(), {
    algorithm: "HS256",
    issuer: "vds-tds",
    audience: "vds-tds-api",
    expiresIn: Math.min(
      accessTokenLifetime,
      Math.max(0, Math.floor((sessionExpiry.getTime() - Date.now()) / 1000)),
    ),
  });

const loginUser = async (
  payload: ILoginPayload,
  trackingInfo: ReturnType<typeof getTrackingInfo>,
) => {
  const { identifier, password, code } = payload;

  await enforceRateLimit(
    `login:network:${trackingInfo.ipAddress}`,
    100,
    authWindow,
  );
  await enforceRateLimit(
    `login:identifier:${identifier.toLowerCase()}`,
    10,
    authWindow,
  );
  const user = await userServices
    .getUserByIdentifier(identifier)
    .catch((error: unknown) => {
      if (
        !(error instanceof ApiError) ||
        ![403, 404].includes(error.statusCode)
      )
        throw error;
      return null;
    });
  if (user) await enforceRateLimit(`login:account:${user._id}`, 10, authWindow);
  const isPasswordMatched = await bcrypt.compare(
    password,
    user?.password ?? dummyPasswordHash,
  );

  if (!user || !isPasswordMatched) {
    await loginHistoryServices.createLoginHistory({
      ...(user ? { userId: user._id } : {}),
      email: user?.email ?? identifier,
      action: "failed_login",
      ...trackingInfo,
      status: "failure",
    });
    throw new ApiError(403, "Invalid credentials");
  }

  const refreshToken = randomBytes(32).toString("base64url");
  const sessionId = randomUUID();
  const refreshTokenExpiry = new Date(Date.now() + refreshTokenLifetime * 1000);
  const accessToken = signAccessToken(
    String(user._id),
    sessionId,
    refreshTokenExpiry,
  );
  const account = {
    _id: user._id,
    email: user.email,
    password: user.password,
    type: user.type,
    status: "active" as const,
    isDeleted: { $ne: true },
  };
  const requiresLoginOtp = user.type === "admin" && ENV.ADMIN_LOGIN_OTP_ENABLED;
  if (requiresLoginOtp && !code) {
    await enforceRateLimit(`login:admin-code:${user._id}`, 3, authWindow);
    const loginCode = generateCode();
    const loginOtpDigest = otpDigest(`login:${user.email}`, loginCode);
    const result = await User.updateOne(account, {
      $set: { loginOtpDigest, loginOtpExpiry: codeExpiry() },
    });
    if (!result.matchedCount) throw new ApiError(403, "Invalid credentials");
    try {
      await sendEmail(
        user.email,
        "Your administrator sign-in code",
        `<p>Your sign-in code is <strong>${loginCode}</strong>. It expires in 5 minutes.</p>`,
      );
    } catch (error) {
      await User.updateOne(
        { _id: user._id, loginOtpDigest },
        { $unset: { loginOtpDigest: 1, loginOtpExpiry: 1 } },
      );
      throw error;
    }
    return { verificationRequired: true as const };
  }
  const sessionCreated = await User.updateOne(
    {
      ...account,
      ...(requiresLoginOtp && code
        ? {
            loginOtpDigest: otpDigest(`login:${user.email}`, code),
            loginOtpExpiry: { $gt: new Date() },
          }
        : {}),
    },
    {
      $set: {
        refreshToken: digest(refreshToken),
        sessionId,
        refreshTokenExpiry,
      },
      $unset: { loginOtpDigest: 1, loginOtpExpiry: 1 },
    },
  );
  if (!sessionCreated.modifiedCount)
    throw new ApiError(403, "Invalid credentials");

  await loginHistoryServices.createLoginHistory({
    userId: user._id,
    email: user.email,
    action: "login",
    ...trackingInfo,
    status: "success",
  });
  return {
    verificationRequired: false as const,
    user: (await getMe(String(user._id))).data,
    accessToken,
    refreshToken,
  };
};

const logoutUser = async (
  refreshToken: string | undefined,
  sessionId: string | undefined,
  trackingInfo: ReturnType<typeof getTrackingInfo>,
) => {
  if (!sessionId && !refreshToken) return;
  const result = await User.findOneAndUpdate(
    sessionId ? { sessionId } : { refreshToken: digest(refreshToken!) },
    { $unset: userSessionFields },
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

const forgotPassword = async (email: string, ipAddress: string) => {
  await enforceRateLimit(`recovery:network:${ipAddress}`, 40, authWindow);
  await enforceRateLimit(`recovery:email:${email}`, 3, authWindow);
  const otp = generateCode();
  const resetPasswordOtp = otpDigest(email, otp);
  const resetPasswordOtpExpiry = codeExpiry();
  const account = await User.findOneAndUpdate(
    { email, status: "active" },
    { $set: { resetPasswordOtp, resetPasswordOtpExpiry } },
  )
    .select("_id")
    .lean();
  if (!account) return;

  after(async () => {
    try {
      await sendEmail(
        email,
        "Your Password Reset OTP",
        getResetPasswordEmailTemplate({ otp, userName: "User" }),
      );
    } catch {
      await User.updateOne(
        { _id: account._id, resetPasswordOtp },
        { $unset: { resetPasswordOtp: 1, resetPasswordOtpExpiry: 1 } },
      );
    }
  });
};

const resetPassword = async (
  payload: { email: string; otp: string; newPassword: string },
  ipAddress: string,
) => {
  const { email, otp, newPassword } = payload;
  await enforceRateLimit(`reset:network:${ipAddress}`, 50, authWindow);
  await enforceRateLimit(`reset:email:${email}`, 5, authWindow);
  const password = await bcrypt.hash(newPassword, 12);
  const result = await User.updateOne(
    {
      email,
      status: "active",
      isDeleted: { $ne: true },
      resetPasswordOtp: otpDigest(email, otp),
      resetPasswordOtpExpiry: { $gt: new Date() },
    },
    {
      $set: { password, passwordChangedAt: new Date() },
      $unset: { ...userVerificationFields, ...userSessionFields },
    },
  );
  if (!result.modifiedCount) throw new ApiError(400, "Invalid or expired OTP");
};

const refreshToken = async (refreshToken: string) => {
  getAccessTokenSecret();
  if (!/^[A-Za-z0-9_-]{43}$/.test(refreshToken))
    throw new ApiError(401, "Invalid or expired session");
  const replacement = randomBytes(32).toString("base64url");
  const user = await User.findOneAndUpdate(
    {
      refreshToken: digest(refreshToken),
      status: "active",
      refreshTokenExpiry: { $gt: new Date() },
      sessionId: { $exists: true },
    },
    { $set: { refreshToken: digest(replacement) } },
  )
    .select("+sessionId +refreshTokenExpiry")
    .lean();
  if (!user?.sessionId || !user.refreshTokenExpiry)
    throw new ApiError(401, "Invalid or expired session");
  return {
    accessToken: signAccessToken(
      String(user._id),
      user.sessionId,
      user.refreshTokenExpiry,
    ),
    refreshToken: replacement,
    refreshMaxAge: Math.max(
      0,
      Math.floor((user.refreshTokenExpiry.getTime() - Date.now()) / 1000),
    ),
  };
};

const updateProfile = async (userId: string, body: unknown) => {
  const {
    email,
    currentPassword,
    verificationCode,
    currentEmailCode,
    ...payload
  } = profileSchema.parse(body);
  const user = await User.findOne({ _id: userId, status: "active" })
    .select("+password")
    .lean();
  if (!user) throw new ApiError(403, "Your account is not active");
  const account = {
    _id: userId,
    status: "active" as const,
    isDeleted: { $ne: true },
    email: user.email,
    password: user.password,
  };
  if (email === user.email) {
    const result = await User.updateOne(
      account,
      { $set: { ...payload, updatedBy: userId } },
      { runValidators: true },
    );
    if (!result.matchedCount)
      throw new ApiError(409, "Account changed. Try again.");
    return { data: (await getMe(userId)).data };
  }

  await enforceRateLimit(`profile:email:${userId}`, 8, authWindow);
  if (
    !currentPassword ||
    !(await bcrypt.compare(currentPassword, user.password))
  ) {
    throw new ApiError(
      400,
      "Enter your current password to change your email.",
    );
  }
  if (await User.exists({ email, _id: { $ne: userId } })) {
    throw new ApiError(409, "This email address is already in use");
  }
  const purpose = `email-change:${userId}:${email}`;
  if (!verificationCode) {
    const code = generateCode();
    const oldEmailCode = user.type === "admin" ? generateCode() : "";
    const emailChangeOtpDigest = otpDigest(purpose, `${code}:${oldEmailCode}`);
    const result = await User.updateOne(account, {
      $set: { emailChangeOtpDigest, emailChangeOtpExpiry: codeExpiry() },
    });
    if (!result.matchedCount)
      throw new ApiError(409, "Account changed. Try again.");
    await sendEmail(
      email,
      "Verify your new email address",
      `<p>Your verification code is <strong>${code}</strong>. It expires in 5 minutes.</p>`,
    );
    if (oldEmailCode) {
      await sendEmail(
        user.email,
        "Approve your administrator email change",
        `<p>Your approval code is <strong>${oldEmailCode}</strong>. It expires in 5 minutes.</p>`,
      );
    }
    return { verificationRequired: true as const };
  }

  const result = await User.updateOne(
    {
      ...account,
      type: user.type,
      emailChangeOtpDigest: otpDigest(
        purpose,
        `${verificationCode}:${user.type === "admin" ? (currentEmailCode ?? "") : ""}`,
      ),
      emailChangeOtpExpiry: { $gt: new Date() },
    },
    {
      $set: { ...payload, email, updatedBy: userId },
      $unset: { ...userSessionFields, ...userVerificationFields },
    },
    { runValidators: true },
  );
  if (!result.matchedCount)
    throw new ApiError(400, "Invalid or expired verification code.");
  after(async () => {
    await sendEmail(
      user.email,
      "Your account email address changed",
      "<p>Your sign-in and recovery email address was changed. Contact your administrator if you did not make this change.</p>",
    ).catch(() => {});
  });
  return { emailChanged: true as const };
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
      $unset: { ...userVerificationFields, ...userSessionFields },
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
