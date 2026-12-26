import "server-only";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

/** Without MONGODB_URI the shop runs read-only on the starter catalogue. */
export const hasDb = Boolean(uri);

const g = globalThis as typeof globalThis & { _mongoose?: Promise<typeof mongoose> };

/** One Mongoose connection, cached across hot reloads and warm serverless calls. */
export async function connectDb() {
  if (!uri) throw new Error("MONGODB_URI is not set");
  // Give up after 8 seconds (the default is 30), so a visitor sees the error page, not a blank wait.
  g._mongoose ??= mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 8000 }).catch((err) => {
    g._mongoose = undefined;
    throw err;
  });
  return g._mongoose;
}
