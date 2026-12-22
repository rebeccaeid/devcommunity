import "server-only";
import mongoose from "mongoose";

/**
 * One connection per server instance. The promise is kept on globalThis because
 * dev hot-reloads re-run this module, and serverless functions reuse a warm process.
 */
const globalCache = globalThis as typeof globalThis & {
  mongooseConnection?: Promise<typeof mongoose> | null;
};

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (!globalCache.mongooseConnection) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set. See .env.example.");
    globalCache.mongooseConnection = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
  }
  try {
    return await globalCache.mongooseConnection;
  } catch (error) {
    // Let the next request try again instead of replaying a failed connection forever.
    globalCache.mongooseConnection = null;
    throw error;
  }
}
