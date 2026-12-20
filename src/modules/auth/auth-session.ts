import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import dbConnect from "@/config/dbConnect";
import User from "@/modules/user/user.model";

export function activeRefreshSessionFilter(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;

  return {
    refreshToken: createHash("sha256").update(token).digest("hex"),
    status: "active" as const,
    refreshTokenExpiry: { $gt: new Date() },
    sessionId: { $exists: true },
  };
}

export async function hasActiveSession() {
  const token = (await cookies()).get("refreshToken")?.value;
  const filter = token && activeRefreshSessionFilter(token);
  if (!filter) return false;

  await dbConnect();
  const user = await User.findOne(filter, { sessionId: 1 }).lean();
  return Boolean(user?.sessionId);
}
