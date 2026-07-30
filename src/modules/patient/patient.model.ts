import { model, Model, models, Query, Schema } from "mongoose";
import { IPatient, PatientModel } from "./patient.interface";

const PatientSchema: Schema<IPatient> = new Schema(
  {
    patientId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      index: true,
    },
    dateOfBirth: {
      type: Date,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
      index: true,
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    maritalStatus: {
      type: String,
      enum: ["single", "married", "divorced", "widowed"],
    },
    occupation: {
      type: String,
    },
    phone: {
      type: String,
      required: true,
      index: true,
    },
    email: {
      type: String,
    },
    address: {
      type: String,
    },
    emergencyContact: {
      name: { type: String },
      relationship: { type: String },
      phone: { type: String },
    },
    pastIllnesses: [
      {
        type: String,
      },
    ],
    familyHistory: [
      {
        type: String,
      },
    ],
    allergies: [
      {
        type: String,
      },
    ],
    addictions: [
      {
        type: String,
      },
    ],
    miasm: {
      type: String,
      enum: ["Psora", "Sycosis", "Syphilis", "Tubercular", "Mixed"],
    },
    thermalState: {
      type: String,
      enum: ["Chilly", "Hot", "Ambithermal"],
    },
    temperament: {
      type: String,
      enum: ["Nervous", "Bilious", "Sanguine", "Phlegmatic"],
    },
    constitution: {
      type: String,
    },
    diathesis: {
      type: String,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "deceased"],
      default: "active",
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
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

PatientSchema.index({ isDeleted: 1, status: 1 });
PatientSchema.index({ isDeleted: 1, gender: 1 });

PatientSchema.index({
  name: "text",
  phone: "text",
  patientId: "text",
});

PatientSchema.pre("validate", async function () {
  if (!this.patientId) {
    try {
      const patientModel = this.constructor as Model<IPatient>;

      const lastPatient = await patientModel.findOne().sort({ createdAt: -1 });

      let nextIdNumber = 1;

      if (lastPatient && typeof lastPatient.patientId === "number") {
        nextIdNumber = lastPatient.patientId + 1;
      }

      this.patientId = nextIdNumber;
    } catch (error) {
      new Error((error as Error).message || "Error generating patientId.");
    }
  }

  const today = new Date();

  if (this.dateOfBirth && this.isModified("dateOfBirth")) {
    try {
      const birthDate = new Date(this.dateOfBirth);
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDifference = today.getMonth() - birthDate.getMonth();

      if (
        monthDifference < 0 ||
        (monthDifference === 0 && today.getDate() < birthDate.getDate())
      ) {
        calculatedAge--;
      }
      this.age = calculatedAge;
    } catch (error) {
      new Error(
        (error as Error).message || "Error calculating age from Date of Birth.",
      );
    }
  } else if (this.age !== undefined && !this.dateOfBirth) {
    const estimatedBirthYear = today.getFullYear() - this.age;

    this.dateOfBirth = new Date(estimatedBirthYear, 0, 1);
  }
});

PatientSchema.pre(/^find/, function (this: Query<IPatient, IPatient>) {
  if (this.getOptions().skipIsDeleted) {
    return;
  }
  this.find({ isDeleted: { $ne: true } });
});

const Patient =
  (models.Patient as Model<IPatient, PatientModel>) ||
  model<IPatient, PatientModel>("Patient", PatientSchema);

export default Patient;
