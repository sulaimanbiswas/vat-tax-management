import mongoose from "mongoose";
import { z } from "zod";
import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { seedPasswordSchema } from "@/modules/auth/auth.validation";
import Role from "@/modules/role/role.model";
import User from "@/modules/user/user.model";

export async function seedFirstAdministrator() {
  const email = z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(254)
    .safeParse(process.env.SEED_ADMIN_EMAIL);
  const password = seedPasswordSchema.safeParse(
    process.env.SEED_ADMIN_PASSWORD,
  );

  if (!email.success) {
    throw new Error("Set SEED_ADMIN_EMAIL to a valid email address");
  }

  if (!password.success) {
    throw new Error(
      "Set SEED_ADMIN_PASSWORD to a password of 8 characters or more and at most 72 bytes, with uppercase, lowercase, a number, and a special character",
    );
  }

  try {
    await dbConnect();

    const existingUser = await User.exists({
      $or: [{ type: "admin" }, { email: email.data }],
    }).setOptions({ skipIsDeleted: true });

    if (existingUser) {
      throw new Error(
        "Account setup has already been completed or the email is in use",
      );
    }

    await Promise.all([Role.init(), User.init()]);

    const role = await Role.findOneAndUpdate(
      { slug: "super-admin" },
      {
        $setOnInsert: { name: "Super Admin" },
        $set: {
          permissions: Object.values(PERMISSIONS),
          isDefault: true,
          level: 1,
          status: "active",
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    );

    await User.create({
      // Both collections can use the same ID, which prevents concurrent seeds
      // with different email addresses from creating multiple accounts.
      _id: role._id,
      name: "Super Admin",
      email: email.data,
      phone: "1234567890",
      password: password.data,
      role: role._id,
      gender: "other",
      type: "admin",
      status: "active",
    });

    console.log("Super Admin role and account created successfully");
  } finally {
    await mongoose.disconnect();
  }
}
