import { Router } from "express";
import { z } from "zod";
import { UserController } from "../controllers/UserController";
import { AuthService } from "../services/AuthService";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/auth.middleware";

const setPhoneSchema = z.object({
  phone: z.string().min(6).max(20),
  countryCode: z.string().length(2).optional(),
});

export function createUserRouter(
  userController: UserController,
  authService: AuthService,
): Router {
  const router = Router();

  // كل مسارات المستخدم تتطلب مصادقة
  router.use(authMiddleware(authService));

  router.get("/me", asyncHandler(userController.getMyProfile));

  router.patch(
    "/me/phone",
    validate({ body: setPhoneSchema }),
    asyncHandler(userController.setMyPhone),
  );

  return router;
}
