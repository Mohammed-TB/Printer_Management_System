import { MongoUserRepository } from "./repositories/mongo/MongoUserRepository";
import { MongoPricingRuleRepository } from "./repositories/mongo/MongoPricingRuleRepository";
import { MongoAppSettingRepository } from "./repositories/mongo/MongoAppSettingRepository";
import { MongoOrderRepository } from "./repositories/mongo/MongoOrderRepository";
import { MongoOrderItemRepository } from "./repositories/mongo/MongoOrderItemRepository";
import { MongoPaymentRepository } from "./repositories/mongo/MongoPaymentRepository";

import { CloudflareR2Storage } from "./infrastructure/storage/CloudflareR2Storage";
import { GreenApiWhatsAppService } from "./infrastructure/notifications/GreenApiWhatsAppService";

import { PdfService } from "./services/PdfService";
import { AppSettingService } from "./services/AppSettingService";
import { PricingService } from "./services/PricingService";
import { PhoneValidationService } from "./services/PhoneValidationService";
import { FileStorageService } from "./services/FileStorageService";
import { NotificationService } from "./services/NotificationService";
import { UserService } from "./services/UserService";
import { AuthService } from "./services/AuthService";
import { OrderService } from "./services/OrderService";
import { PaymentService } from "./services/PaymentService";

import { AuthController } from "./controllers/AuthController";
import { UserController } from "./controllers/UserController";
import { OrderController } from "./controllers/OrderController";
import { PaymentController } from "./controllers/PaymentController";
import { PricingController } from "./controllers/PricingController";
import { AppSettingController } from "./controllers/AppSettingController";

import type { Controllers } from "./routes";

export interface Container {
  authService: AuthService;
  controllers: Controllers;
}

/**
 * يبني كل التبعيات ويربطها.
 * هذا هو المكان الوحيد الذي يعرف كيف تُركّب الطبقات.
 */
export function buildContainer(): Container {
  // ---------- Repositories ----------
  const userRepo = new MongoUserRepository();
  const pricingRuleRepo = new MongoPricingRuleRepository();
  const appSettingRepo = new MongoAppSettingRepository();
  const orderRepo = new MongoOrderRepository();
  const orderItemRepo = new MongoOrderItemRepository();
  const paymentRepo = new MongoPaymentRepository();

  // ---------- Infrastructure ----------
  const fileStorage = new CloudflareR2Storage();
  const notifier = new GreenApiWhatsAppService();

  // ---------- Services (الأساسيات أولاً) ----------
  const pdfService = new PdfService();
  const appSettingService = new AppSettingService(appSettingRepo);
  const pricingService = new PricingService(pricingRuleRepo, appSettingService);
  const phoneValidation = new PhoneValidationService();
  const fileStorageService = new FileStorageService(fileStorage, pdfService);
  const notificationService = new NotificationService(
    notifier,
    appSettingService,
  );
  const userService = new UserService(userRepo, phoneValidation);
  const authService = new AuthService(userRepo, userService);
  const orderService = new OrderService(
    orderRepo,
    orderItemRepo,
    userService,
    pricingService,
    fileStorageService,
    notificationService,
  );
  const paymentService = new PaymentService(paymentRepo, orderRepo);

  // ---------- Controllers ----------
  const controllers: Controllers = {
    authController: new AuthController(authService),
    userController: new UserController(userService),
    orderController: new OrderController(orderService),
    paymentController: new PaymentController(paymentService),
    pricingController: new PricingController(pricingRuleRepo),
    settingController: new AppSettingController(appSettingService),
  };

  return { authService, controllers };
}
