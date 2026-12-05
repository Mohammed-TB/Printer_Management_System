import { Router } from "express";
import { z } from "zod";
import { AppSettingController } from "../controllers/AppSettingController";
import { AuthService } from "../services/AuthService";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";

const packagingPriceSchema = z.object({
  price: z.number().min(0).max(100000),
});

const templatesSchema = z.object({
  progress: z.string().min(1).max(2000),
  ready: z.string().min(1).max(2000),
});

export function createSettingRouter(
  settingController: AppSettingController,
  authService: AuthService,
): Router {
  const router = Router();

  // GET /settings/packaging-price — متاح للجميع (شفافية)
  router.get(
    "/packaging-price",
    asyncHandler(settingController.getPackagingPrice),
  );

  // ---------- ما يلي يتطلب مصادقة ----------
  router.use(authMiddleware(authService));

  // GET /settings — admin/employee فقط
  router.get(
    "/",
    requireRole("admin", "employee"),
    asyncHandler(settingController.getAll),
  );

  // PUT /settings/packaging-price — admin/employee فقط
  router.put(
    "/packaging-price",
    requireRole("admin", "employee"),
    validate({ body: packagingPriceSchema }),
    asyncHandler(settingController.setPackagingPrice),
  );

  // GET /settings/whatsapp-templates — admin/employee فقط
  router.get(
    "/whatsapp-templates",
    requireRole("admin", "employee"),
    asyncHandler(settingController.getWhatsAppTemplates),
  );

  // PUT /settings/whatsapp-templates — admin/employee فقط
  router.put(
    "/whatsapp-templates",
    requireRole("admin", "employee"),
    validate({ body: templatesSchema }),
    asyncHandler(settingController.setWhatsAppTemplates),
  );

  return router;
}
