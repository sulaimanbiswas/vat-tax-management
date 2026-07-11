import userServices from "../user/user.service";
import { ILoginPayload } from "./auth.interface";
import bcrypt from "bcryptjs";
import { ApiError } from "@/errors/api-error";
import ENV from "@/config/env";
import jwt from "jsonwebtoken";
import User from "../user/user.model";
import {
  userDefaultPopulateFields,
  userDefaultSelectFields,
} from "../user/user.constants";
import { IGenericResponse } from "@/interface/response";
import { IUser } from "../user/user.interface";

const loginUser = async (payload: ILoginPayload) => {
  const { identifier, password } = payload;

  const user = await userServices.getUserByIdentifier(identifier);

  const isPasswordMatched = await bcrypt.compare(password, user.password);

  if (!isPasswordMatched) {
    throw new ApiError(401, "Invalid credentials");
  }

  const jwtPayload = {
    userId: (user as any)._id,
    email: user.email,
    role: user.role,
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

const logoutUser = async (refreshToken: string) => {
  const result = await User.findOneAndUpdate(
    { refreshToken },
    { refreshToken: null },
    { returnDocument: "after" },
  );

  return result;
};

const getMe = async (userId: string): Promise<IGenericResponse<IUser>> => {
  const result = await User.findById(userId)
    .populate(userDefaultPopulateFields)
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

export const authServices = {
  loginUser,
  logoutUser,
  getMe,
};
