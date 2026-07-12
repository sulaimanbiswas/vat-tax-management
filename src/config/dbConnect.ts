import mongoose from "mongoose";
import ENV from "./env";

// Import all models to ensure they are registered with Mongoose
import "@/modules/login-history/login-history.model";
import "@/modules/role/role.model";
import "@/modules/user/user.model";

const MONGODB_URI = ENV.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env",
  );
}

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

const dbConnect = async () => {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      // bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("✅ New Database Connection Established");
      return mongoose;
    });
  }
};

try {
  cached.conn = await cached.promise;
} catch (error) {
  cached.promise = null;
  console.error("❌ Database Connection Error:", error);
  throw error;
}

export default dbConnect;
