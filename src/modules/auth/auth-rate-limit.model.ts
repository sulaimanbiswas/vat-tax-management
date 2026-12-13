import { model, models, Schema, type Model } from "mongoose";

interface IAuthRateLimit {
  _id: string;
  count: number;
  expiresAt: Date;
}

const AuthRateLimitSchema = new Schema<IAuthRateLimit>(
  {
    _id: { type: String, required: true },
    count: { type: Number, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { versionKey: false },
);

export default (models.AuthRateLimit as Model<IAuthRateLimit>) ||
  model<IAuthRateLimit>("AuthRateLimit", AuthRateLimitSchema);
