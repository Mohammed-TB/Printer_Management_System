import { Router } from "express";
import { z } from "zod";
import { AuthController } from "../controllers/AuthController";
import { AuthService } from "../services/AuthService";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/auth.middleware";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().min(6).max(20),
  countryCode: z.string().length(2).optional(), // ISO 3166-1 alpha-2
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export function createAuthRouter(
  authController: AuthController,
  authService: AuthService,
): Router {
  const router = Router();

  router.post(
    "/register",
    validate({ body: registerSchema }),
    asyncHandler(authController.register),
  );

  router.post(
    "/login",
    validate({ body: loginSchema }),
    asyncHandler(authController.login),
  );

  router.get(
    "/me",
    authMiddleware(authService),
    asyncHandler(authController.me),
  );

  return router;
}
