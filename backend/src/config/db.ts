import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../utils/logger";

/**
 * يتصل بقاعدة البيانات.
 * يرمي خطأً إذا فشل الاتصال (ليوقف server.ts التشغيل).
 */
export async function connectDatabase(): Promise<void> {
  mongoose.set("strictQuery", true);

  // أحداث الاتصال (لمراقبة الحالة بعد البدء)
  mongoose.connection.on("connected", () => {
    logger.info(`MongoDB connected: ${mongoose.connection.name}`);
  });

  mongoose.connection.on("error", (err) => {
    logger.error("MongoDB connection error", { error: err.message });
  });

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });

  try {
    // dbName موجود داخل MONGODB_URI نفسه (مثل: .../print_shop)
    await mongoose.connect(env.mongoUri);
  } catch (error) {
    logger.error("MongoDB connection failed", {
      error: (error as Error).message,
    });
    throw error;
  }
}

/**
 * يغلق الاتصال بأمان.
 * يُستخدم في graceful shutdown.
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    logger.info("MongoDB disconnected gracefully");
  } catch (error) {
    logger.error("Error while disconnecting MongoDB", {
      error: (error as Error).message,
    });
    throw error;
  }
}
