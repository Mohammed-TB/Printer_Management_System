import { createServer } from "node:http";
import { connectDatabase, disconnectDatabase } from "./config/db";
import { buildContainer } from "./container";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./utils/logger";

async function bootstrap(): Promise<void> {
  try {
    // 1. الاتصال بقاعدة البيانات
    await connectDatabase();

    // 2. بناء التبعيات
    const container = buildContainer();

    // 3. بناء التطبيق
    const app = createApp(container);

    // 4. تشغيل الخادم
    const httpServer = createServer(app);
    httpServer.listen(env.port, () => {
      logger.info(`Backend API running at http://localhost:${env.port}`);
    });

    // 5. Graceful shutdown
    const shutdown = async (signal: string): Promise<void> => {
      logger.info(`${signal} received. Shutting down gracefully...`);

      httpServer.close(async (err) => {
        if (err) {
          logger.error("Error while closing HTTP server", {
            error: err.message,
          });
          process.exit(1);
        }

        try {
          await disconnectDatabase();
          logger.info("Shutdown complete");
          process.exit(0);
        } catch (dbErr) {
          logger.error("Error while disconnecting DB", {
            error: (dbErr as Error).message,
          });
          process.exit(1);
        }
      });

      // إن لم يُغلق الخادم خلال 10 ثوانٍ، اخرج قسرياً
      setTimeout(() => {
        logger.error("Forced shutdown after timeout");
        process.exit(1);
      }, 10_000).unref();
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error("Failed to start server", {
      error: (error as Error).message,
      stack: (error as Error).stack,
    });
    process.exit(1);
  }
}

bootstrap();
