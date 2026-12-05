import { Router } from "express";
import { z } from "zod";
import { PricingController } from "../controllers/PricingController";
import { AuthService } from "../services/AuthService";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";

const upsertSchema = z.object({
  paperSize: z.enum(["A4", "A3"]),
  colorMode: z.enum(["color", "bw"]),
  pricePerPage: z.number().min(0).max(100000),
});

export function createPricingRouter(
  pricingController: PricingController,
  authService: AuthService,
): Router {
  const router = Router();

  // GET /pricing — متاح للجميع (حتى بدون تسجيل دخول)
  router.get("/", asyncHandler(pricingController.list));

  // PUT /pricing — admin/employee فقط
  router.put(
    "/",
    authMiddleware(authService),
    requireRole("admin", "employee"),
    validate({ body: upsertSchema }),
    asyncHandler(pricingController.upsert),
  );

  return router;
}
