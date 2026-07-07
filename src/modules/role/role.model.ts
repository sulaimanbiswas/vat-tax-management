import { model, Model, models, Query, Schema } from "mongoose";
import { IRole, RoleModel } from "./role.interface";
import slugify from "slugify";

const RoleSchema: Schema<IRole> = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
    },
    permissions: {
      type: [String],
      default: [],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    level: {
      type: Number,
      default: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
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

// Slug Generation Hook
RoleSchema.pre("validate", async function () {
  const role = this as IRole & { isNew: boolean };

  if (!role.isNew || role.slug) {
    return;
  }

  try {
    const baseSlug = slugify(role.name, {
      lower: true,
      strict: true,
      remove: /[*+~.()'"!:@]/g,
    });

    const regex = new RegExp(`^${baseSlug}(-[0-9]+)?$`, "i");

    const existingRoles = await (role.constructor as Model<IRole>).find(
      { slug: regex },
      { slug: 1 },
    );

    if (existingRoles.length === 0) {
      role.slug = baseSlug;
    } else {
      let maxCounter = 0;
      existingRoles.forEach((r) => {
        const match = r.slug.match(/-([0-9]+)$/);
        if (match) {
          const count = parseInt(match[1], 10);
          if (count > maxCounter) maxCounter = count;
        }
      });
      role.slug = `${baseSlug}-${maxCounter + 1}`;
    }
  } catch (error) {
    throw new Error("Error generating slug: " + (error as Error).message);
  }
});

// Query Middleware: Hide soft-deleted roles
RoleSchema.pre(/^find/, function (this: Query<IRole, IRole>) {
  if (this.getOptions().skipIsDeleted) {
    return;
  }

  this.find({ isDeleted: { $ne: true } });
});

// Indexes for faster querying
RoleSchema.index({ isDeleted: 1, status: 1 });
RoleSchema.index({ isDefault: 1 });
RoleSchema.index({ level: 1 });

const Role =
  (models.Role as Model<IRole, RoleModel>) ||
  model<IRole, RoleModel>("Role", RoleSchema);

export default Role;
