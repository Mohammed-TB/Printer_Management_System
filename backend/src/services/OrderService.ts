import { IOrderRepository } from "../repositories/IOrderRepository";
import { IOrderItemRepository } from "../repositories/IOrderItemRepository";
import { IOrder } from "../models/Order";
import { IOrderItem } from "../models/OrderItem";
import { UserService } from "./UserService";
import { PricingService } from "./PricingService";
import { FileStorageService } from "./FileStorageService";
import { NotificationService } from "./NotificationService";
import {
  BadRequestError,
  NotFoundError,
  ForbiddenError,
} from "../utils/errors";
import { logger } from "../utils/logger";
import type {
  OrderStatus,
  PaperSize,
  ColorMode,
  DeliveryMethod,
} from "../models/types";
import { roundMoney, isValidMoney } from "../utils/money";

export interface OrderItemInput {
  file: {
    buffer: Buffer;
    originalFileName: string;
  };
  paperSize: PaperSize;
  colorMode: ColorMode;
  copies: number;
  hasPackaging: boolean;
}

export interface CreateOrderInput {
  customerId: string;
  items: OrderItemInput[];
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string | null;
}

export interface OrderWithItems {
  order: IOrder;
  items: IOrderItem[];
}

export interface UpdateStatusInput {
  orderId: string;
  newStatus: OrderStatus;
  actorId: string;
  actorRole: "admin" | "employee" | "customer";
  cancelReason?: string;
  /** عند الانتقال إلى ready: الخصم والرسوم */
  discountAmount?: number;
  deliveryFee?: number;
}

export class OrderService {
  constructor(
    private readonly orderRepo: IOrderRepository,
    private readonly orderItemRepo: IOrderItemRepository,
    private readonly userService: UserService,
    private readonly pricingService: PricingService,
    private readonly fileStorageService: FileStorageService,
    private readonly notificationService: NotificationService,
  ) {}

  // ============================================================
  // إنشاء طلب
  // ============================================================
  async createOrder(input: CreateOrderInput): Promise<OrderWithItems> {
    if (!input.items || input.items.length === 0) {
      throw new BadRequestError("Order must contain at least one file");
    }

    // 1. التحقق من وجود رقم الهاتف (إجباري قبل أول طلب)
    const phone = await this.userService.ensurePhoneExists(input.customerId);
    const customer = await this.userService.getUserById(input.customerId);

    // 2. رفع الملفات وحساب الأسعار
    const uploadedFiles: Array<{
      file: Awaited<ReturnType<FileStorageService["uploadPdf"]>>;
      input: OrderItemInput;
      pricing: Awaited<ReturnType<PricingService["calculateItemPrice"]>>;
    }> = [];

    for (const item of input.items) {
      // رفع الملف (يتحقق من PDF ويعدّ الصفحات)
      const uploaded = await this.fileStorageService.uploadPdf(
        item.file.buffer,
        item.file.originalFileName,
        `orders/tmp`, // مؤقتاً، نعيد التسمية بعد إنشاء الطلب
      );

      // حساب السعر
      const pricing = await this.pricingService.calculateItemPrice({
        paperSize: item.paperSize,
        colorMode: item.colorMode,
        copies: item.copies,
        hasPackaging: item.hasPackaging,
        pageCount: uploaded.pageCount,
      });

      uploadedFiles.push({ file: uploaded, input: item, pricing });
    }

    // 3. حساب الإجمالي التقديري
 const estimatedTotal = this.pricingService.calculateEstimatedTotal(
   uploadedFiles.map((u) => ({ lineTotal: u.pricing.lineTotal })),
 );

    // 4. إنشاء Order
    const order = await this.orderRepo.create({
      customerId: input.customerId,
      estimatedTotal,
      deliveryMethod: input.deliveryMethod,
      deliveryAddress: input.deliveryAddress ?? null,
      customerNameSnapshot: customer.name,
      customerPhoneSnapshot: phone,
    });

    // 5. إنشاء OrderItem[]
    const orderItems = await this.orderItemRepo.createMany(
      uploadedFiles.map((u) => ({
        orderId: order.id,
        originalFileName: u.file.originalFileName,
        storageKey: u.file.storageKey,
        fileUrl: u.file.fileUrl,
        fileSizeBytes: u.file.fileSizeBytes,
        pageCount: u.file.pageCount,
        paperSize: u.input.paperSize,
        colorMode: u.input.colorMode,
        copies: u.input.copies,
        hasPackaging: u.input.hasPackaging,
        pricePerPageSnapshot: u.pricing.pricePerPage,
        packagingPriceSnapshot: u.pricing.packagingPrice,
        lineTotal: u.pricing.lineTotal,
      })),
    );

    logger.info("[Order] Created", {
      orderId: order.id,
      customerId: input.customerId,
      items: orderItems.length,
      estimatedTotal,
    });

    return { order, items: orderItems };
  }

  // ============================================================
  // جلب طلب واحد (مع بنوده)
  // ============================================================
  async getOrderById(
    orderId: string,
    requesterId: string,
    requesterRole: "admin" | "employee" | "customer",
  ): Promise<OrderWithItems> {
    const order = await this.orderRepo.findById(orderId);
    if (!order) throw new NotFoundError("Order not found");

    // العميل يرى طلباته فقط
    if (
      requesterRole === "customer" &&
      order.customerId.toString() !== requesterId
    ) {
      throw new ForbiddenError("You do not have access to this order");
    }

    const items = await this.orderItemRepo.findByOrderId(orderId);
    return { order, items };
  }

  // ============================================================
  // جلب قائمة الطلبات
  // ============================================================
  async listOrders(filters: {
    customerId?: string;
    status?: OrderStatus;
    page?: number;
    limit?: number;
    requesterId: string;
    requesterRole: "admin" | "employee" | "customer";
  }) {
    // العميل يرى طلباته فقط، بغض النظر عن ما يمرره
    const effectiveCustomerId =
      filters.requesterRole === "customer"
        ? filters.requesterId
        : filters.customerId;

    return this.orderRepo.findMany({
      customerId: effectiveCustomerId,
      status: filters.status,
      page: filters.page,
      limit: filters.limit,
    });
  }

  // ============================================================
  // تغيير الحالة (قلب النظام)
  // ============================================================
  async updateStatus(input: UpdateStatusInput): Promise<OrderWithItems> {
    const order = await this.orderRepo.findById(input.orderId);
    if (!order) throw new NotFoundError("Order not found");

    this.assertTransitionAllowed(order.status, input.newStatus);
    this.assertActorAllowed(input, order);

    // حالات خاصة
    if (input.newStatus === "ready") {
      return this.transitionToReady(order, input);
    }

    if (input.newStatus === "cancelled") {
      return this.transitionToCancelled(order, input);
    }

    // pending → progress
    if (input.newStatus === "progress") {
      return this.transitionToProgress(order, input);
    }

    // delivered
    if (input.newStatus === "delivered") {
      return this.transitionToDelivered(order, input);
    }

    throw new BadRequestError("Unsupported status transition");
  }

  // ============================================================
  // الانتقالات الخاصة
  // ============================================================
  private async transitionToProgress(
    order: IOrder,
    input: UpdateStatusInput,
  ): Promise<OrderWithItems> {
    const updated = await this.orderRepo.updateStatus(order.id, "progress");
    if (!updated) throw new NotFoundError("Order not found");

    // إشعار "قيد التحضير" (best effort)
    if (!updated.progressNotifiedAt) {
      const result = await this.notificationService.notifyProgress({
        orderId: updated.id,
        customerName: updated.customerNameSnapshot,
        customerPhone: updated.customerPhoneSnapshot,
      });
      if (result.sent) {
        await this.orderRepo.markProgressNotified(updated.id, new Date());
      }
    }

    return this.getOrderById(updated.id, input.actorId, input.actorRole);
  }

  private async transitionToReady(
    order: IOrder,
    input: UpdateStatusInput,
  ): Promise<OrderWithItems> {
  const discountAmount = roundMoney(input.discountAmount ?? 0);
  const deliveryFee = roundMoney(input.deliveryFee ?? 0);

  if (!isValidMoney(discountAmount) || !isValidMoney(deliveryFee)) {
    throw new BadRequestError(
      "Discount and delivery fee must be valid non-negative numbers",
    );
  }
  if (discountAmount > order.estimatedTotal) {
    throw new BadRequestError("Discount cannot exceed estimated total");
  }

  const finalTotal = roundMoney(
    order.estimatedTotal - discountAmount + deliveryFee,
  );

    // حفظ الخصم والرسوم و finalTotal
    let updated = await this.orderRepo.updateFinalFees(order.id, {
      discountAmount,
      deliveryFee,
      finalTotal,
    });
    if (!updated) throw new NotFoundError("Order not found");

    // تغيير الحالة إلى ready
    updated = await this.orderRepo.updateStatus(order.id, "ready");
    if (!updated) throw new NotFoundError("Order not found");

    // إشعار "جاهز" (best effort)
    if (!updated.readyNotifiedAt) {
      const result = await this.notificationService.notifyReady({
        orderId: updated.id,
        customerName: updated.customerNameSnapshot,
        customerPhone: updated.customerPhoneSnapshot,
        finalTotal,
      });
      if (result.sent) {
        await this.orderRepo.markReadyNotified(updated.id, new Date());
      }
    }

    return this.getOrderById(updated.id, input.actorId, input.actorRole);
  }

  private async transitionToDelivered(
    order: IOrder,
    input: UpdateStatusInput,
  ): Promise<OrderWithItems> {
    // لا يمكن التسليم قبل ready
    if (order.status !== "ready") {
      throw new BadRequestError("Order must be ready before delivery");
    }

    const updated = await this.orderRepo.updateStatus(order.id, "delivered");
    if (!updated) throw new NotFoundError("Order not found");

    return this.getOrderById(updated.id, input.actorId, input.actorRole);
  }

  private async transitionToCancelled(
    order: IOrder,
    input: UpdateStatusInput,
  ): Promise<OrderWithItems> {
    const updated = await this.orderRepo.updateStatus(order.id, "cancelled", {
      cancelledAt: new Date(),
      cancelReason: input.cancelReason ?? null,
    });
    if (!updated) throw new NotFoundError("Order not found");

    return this.getOrderById(updated.id, input.actorId, input.actorRole);
  }

  // ============================================================
  // قواعد الانتقال والصلاحيات
  // ============================================================
  private assertTransitionAllowed(
    current: OrderStatus,
    next: OrderStatus,
  ): void {
    const allowed: Record<OrderStatus, OrderStatus[]> = {
      pending: ["progress", "cancelled"],
      progress: ["ready"],
      ready: ["delivered"],
      delivered: [],
      cancelled: [],
    };

    if (!allowed[current].includes(next)) {
      throw new BadRequestError(
        `Cannot transition from "${current}" to "${next}"`,
      );
    }
  }

  private assertActorAllowed(input: UpdateStatusInput, order: IOrder): void {
    // العميل: يلغي فقط، وفقط إذا كان الطلب pending
    if (input.actorRole === "customer") {
      if (input.newStatus !== "cancelled") {
        throw new ForbiddenError("Customers can only cancel orders");
      }
      if (order.status !== "pending") {
        throw new ForbiddenError(
          "You can only cancel orders that are still pending",
        );
      }
      if (order.customerId.toString() !== input.actorId) {
        throw new ForbiddenError("You do not have access to this order");
      }
      return;
    }

    // admin/employee: كل الانتقالات ما عدا الإلغاء (يُسمح به أيضاً)
    // لا شيء إضافي الآن
  }
}
