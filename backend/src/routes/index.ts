import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { UserController } from "../controllers/UserController";
import { OrderController } from "../controllers/OrderController";
import { PaymentController } from "../controllers/PaymentController";
import { PricingController } from "../controllers/PricingController";
import { AppSettingController } from "../controllers/AppSettingController";
import { AuthService } from "../services/AuthService";

import { createAuthRouter } from "./auth.routes";
import { createUserRouter } from "./user.routes";
import { createOrderRouter } from "./order.routes";
import { createPricingRouter } from "./pricing.routes";
import { createSettingRouter } from "./setting.routes";

export interface Controllers {
  authController: AuthController;
  userController: UserController;
  orderController: OrderController;
  paymentController: PaymentController;
  pricingController: PricingController;
  settingController: AppSettingController;
}

export function createRootRouter(
  controllers: Controllers,
  authService: AuthService,
): Router {
  const router = Router();

  router.use(
    "/auth",
    createAuthRouter(controllers.authController, authService),
  );
  router.use(
    "/users",
    createUserRouter(controllers.userController, authService),
  );
  router.use(
    "/orders",
    createOrderRouter(
      controllers.orderController,
      controllers.paymentController,
      authService,
    ),
  );
  router.use(
    "/pricing",
    createPricingRouter(controllers.pricingController, authService),
  );
  router.use(
    "/settings",
    createSettingRouter(controllers.settingController, authService),
  );

  return router;
}
