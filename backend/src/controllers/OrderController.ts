import { Request, Response } from "express";
import { OrderService } from "../services/OrderService";
import { UnauthorizedError, BadRequestError } from "../utils/errors";
import { getRouteParam } from "../utils/routeParams";
import type {
  PaperSize,
  ColorMode,
  DeliveryMethod,
  OrderStatus,
} from "../models/types";

interface ParsedOrderItem {
  paperSize: PaperSize;
  colorMode: ColorMode;
  copies: number;
  hasPackaging: boolean;
}

export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  /**
   * POST /orders
   * multipart/form-data:
   *   - files: File[] (PDF)
   *   - items: JSON string — مصفوفة من { paperSize, colorMode, copies, hasPackaging }
   *   - deliveryMethod: 'pickup' | 'delivery'
   *   - deliveryAddress?: string
   *
   * ملاحظة: items[i] يرتبط بـ files[i] بالترتيب.
   */
  create = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const files = (req.files as Express.Multer.File[]) ?? [];
    if (files.length === 0) {
      throw new BadRequestError("At least one PDF file is required");
    }

    // items تأتي كـ JSON string في multipart
    let itemsRaw: ParsedOrderItem[];
    try {
      itemsRaw = JSON.parse(req.body.items);
    } catch {
      throw new BadRequestError("items must be a valid JSON array");
    }

    if (!Array.isArray(itemsRaw) || itemsRaw.length !== files.length) {
      throw new BadRequestError(
        `items length (${itemsRaw.length}) must match files length (${files.length})`,
      );
    }

    const orderItems = files.map((file, idx) => ({
      file: {
        buffer: file.buffer,
        originalFileName: file.originalname,
      },
      paperSize: itemsRaw[idx].paperSize,
      colorMode: itemsRaw[idx].colorMode,
      copies: itemsRaw[idx].copies,
      hasPackaging: itemsRaw[idx].hasPackaging,
    }));

    const result = await this.orderService.createOrder({
      customerId: req.user.id,
      items: orderItems,
      deliveryMethod: req.body.deliveryMethod as DeliveryMethod,
      deliveryAddress: req.body.deliveryAddress ?? null,
    });

    res.status(201).json({
      success: true,
      data: {
        order: result.order.toJSON(),
        items: result.items.map((i) => i.toJSON()),
      },
    });
  };

  /**
   * GET /orders/:id
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const result = await this.orderService.getOrderById(
      getRouteParam(req, "id"),
      req.user.id,
      req.user.role,
    );

    res.status(200).json({
      success: true,
      data: {
        order: result.order.toJSON(),
        items: result.items.map((i) => i.toJSON()),
      },
    });
  };

  /**
   * GET /orders
   * query: page, limit, status, customerId (admin فقط)
   */
  list = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const result = await this.orderService.listOrders({
      requesterId: req.user.id,
      requesterRole: req.user.role,
      customerId: req.query.customerId as string | undefined,
      status: req.query.status as OrderStatus | undefined,
      page: req.query.page ? Number(req.query.page) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
    });

    res.status(200).json({
      success: true,
      data: {
        orders: result.orders.map((o) => o.toJSON()),
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      },
    });
  };

  /**
   * PATCH /orders/:id/status
   * body: { status, cancelReason?, discountAmount?, deliveryFee? }
   */
  updateStatus = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const result = await this.orderService.updateStatus({
      orderId: getRouteParam(req, "id"),
      newStatus: req.body.status,
      actorId: req.user.id,
      actorRole: req.user.role,
      cancelReason: req.body.cancelReason,
      discountAmount: req.body.discountAmount,
      deliveryFee: req.body.deliveryFee,
    });

    res.status(200).json({
      success: true,
      data: {
        order: result.order.toJSON(),
        items: result.items.map((i) => i.toJSON()),
      },
    });
  };

  /**
   * POST /orders/:id/cancel — العميل يلغي طلبه (فقط إذا pending)
   */
  cancelByCustomer = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const result = await this.orderService.updateStatus({
      orderId: getRouteParam(req, "id"),
      newStatus: "cancelled",
      actorId: req.user.id,
      actorRole: "customer",
      cancelReason: req.body.reason,
    });

    res.status(200).json({
      success: true,
      data: {
        order: result.order.toJSON(),
        items: result.items.map((i) => i.toJSON()),
      },
    });
  };
}
