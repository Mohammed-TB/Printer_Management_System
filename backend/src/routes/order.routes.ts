import { Router } from "express";
import { z } from "zod";
import { OrderController } from "../controllers/OrderController";
import { PaymentController } from "../controllers/PaymentController";
import { AuthService } from "../services/AuthService";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { uploadOrderFiles } from "../middlewares/upload.middleware";

// ============================================================
// Schemas
// ============================================================
const orderItemSchema = z.object({
  paperSize: z.enum(["A4", "A3"]),
  colorMode: z.enum(["color", "bw"]),
  copies: z.number().int().min(1).max(10000),
  hasPackaging: z.boolean(),
});

const createOrderBodySchema = z.object({
  items: z.string().refine(
    (val) => {
      try {
        const parsed = JSON.parse(val);
        return (
          Array.isArray(parsed) &&
          parsed.every((i) => orderItemSchema.safeParse(i).success)
        );
      } catch {
        return false;
      }
    },
    { message: "items must be a valid JSON array of order items" },
  ),
  deliveryMethod: z.enum(["pickup", "delivery"]),
  deliveryAddress: z.string().min(1).max(500).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(["progress", "ready", "delivered", "cancelled"]),
  cancelReason: z.string().max(500).optional(),
  discountAmount: z.number().min(0).optional(),
  deliveryFee: z.number().min(0).optional(),
});

const cancelSchema = z.object({
  reason: z.string().max(500).optional(),
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: z
    .enum(["pending", "progress", "ready", "delivered", "cancelled"])
    .optional(),
  customerId: z.string().optional(),
});

// ============================================================
// Router
// ============================================================
export function createOrderRouter(
  orderController: OrderController,
  paymentController: PaymentController,
  authService: AuthService,
): Router {
  const router = Router();

  // كل مسارات الطلبات تتطلب مصادقة
  router.use(authMiddleware(authService));

  // ---------- إنشاء طلب (customer فقط) ----------
  router.post(
    "/",
    requireRole("customer"),
    uploadOrderFiles,
    validate({ body: createOrderBodySchema }),
    asyncHandler(orderController.create),
  );

  // ---------- قائمة الطلبات ----------
  // العميل يرى طلباته؛ admin/employee يرون الجميع
  router.get(
    "/",
    validate({ query: listQuerySchema }),
    asyncHandler(orderController.list),
  );

  // ---------- طلب واحد ----------
  router.get("/:id", asyncHandler(orderController.getById));

  // ---------- إلغاء بواسطة العميل (customer فقط) ----------
  router.post(
    "/:id/cancel",
    requireRole("customer"),
    validate({ body: cancelSchema }),
    asyncHandler(orderController.cancelByCustomer),
  );

  // ---------- تغيير الحالة (admin/employee فقط) ----------
  router.patch(
    "/:id/status",
    requireRole("admin", "employee"),
    validate({ body: updateStatusSchema }),
    asyncHandler(orderController.updateStatus),
  );

  // ============================================================
  // الدفعات (nested تحت الطلب)
  // ============================================================
  router.post(
    "/:orderId/payments",
    requireRole("admin", "employee"),
    validate({
      body: z.object({
        amount: z.coerce.number().positive(),
        method: z.enum(["cash", "bank_transfer", "card"]),
        note: z.string().max(500).optional(),
      }),
    }),
    asyncHandler(paymentController.record),
  );

  router.get("/:orderId/payments", asyncHandler(paymentController.listByOrder));

  return router;
}
