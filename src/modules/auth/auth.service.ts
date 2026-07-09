import userServices from "../user/user.service";
import { ILoginPayload } from "./auth.interface";
import bcrypt from "bcryptjs";
import { ApiError } from "@/errors/api-error";
import ENV from "@/config/env";
import jwt from "jsonwebtoken";
import User from "../user/user.model";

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

export const authServices = {
  loginUser,
};
