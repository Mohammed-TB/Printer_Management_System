import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { createRootRouter } from "./routes";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import type { Container } from "./container";

/**
 * يبني تطبيق Express.
 * يستقبل container جاهزاً — لا ينشئ أي تبعية بنفسه.
 */
export function createApp(container: Container): Express {
  const app = express();

  // ---------- Middlewares عامة ----------
  app.use(helmet());
  app.use(cors());

  // تسجيل الطلبات (فقط في غير الإنتاج، أو بشكل مختصر)
  if (env.nodeEnv !== "test") {
    app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  }

  // JSON parser
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // ---------- Health check ----------
  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Backend API is running",
    });
  });

  // ---------- Routes ----------
  app.use(
    "/api",
    createRootRouter(container.controllers, container.authService),
  );

  // ---------- 404 + Error handling (آخر شيء دائماً) ----------
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
