import { OrderModel, IOrder } from "../../models/Order";
import {
  IOrderRepository,
  CreateOrderData,
  OrderListFilters,
  OrderListResult,
  PaymentSummaryUpdate,
  FinalFeesUpdate,
} from "../IOrderRepository";
import type { OrderStatus } from "../../models/types";
import { normalizePagination } from "../../utils/pagination";

export class MongoOrderRepository implements IOrderRepository {
  async create(data: CreateOrderData): Promise<IOrder> {
    return OrderModel.create(data);
  }

  async findById(id: string): Promise<IOrder | null> {
    return OrderModel.findById(id).exec();
  }

  async findByIdWithItems(id: string): Promise<IOrder | null> {
    // ملاحظة: OrderItem ليس embedded، لذا populate لا يعمل مباشرة.
    // سنستخدم دالة منفصلة في OrderService لجلب الـ items.
    // هذا الـ method يعيد الـ Order فقط حالياً.
    return OrderModel.findById(id).exec();
  }

  async findMany(filters: OrderListFilters): Promise<OrderListResult> {
    const { page, limit, skip } = normalizePagination({
      page: filters.page,
      limit: filters.limit,
    });

    const query: Record<string, any> = {};
    if (filters.customerId) query.customerId = filters.customerId;
    if (filters.status) query.status = filters.status;

    const [orders, total] = await Promise.all([
      OrderModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      OrderModel.countDocuments(query),
    ]);

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
    extra?: { cancelledAt?: Date | null; cancelReason?: string | null },
  ): Promise<IOrder | null> {
    const update: Record<string, any> = { status };
    if (extra?.cancelledAt !== undefined)
      update.cancelledAt = extra.cancelledAt;
    if (extra?.cancelReason !== undefined)
      update.cancelReason = extra.cancelReason;

    return OrderModel.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  async updateFinalFees(
    id: string,
    data: FinalFeesUpdate,
  ): Promise<IOrder | null> {
    return OrderModel.findByIdAndUpdate(
      id,
      {
        discountAmount: data.discountAmount,
        deliveryFee: data.deliveryFee,
        finalTotal: data.finalTotal,
      },
      { new: true },
    ).exec();
  }

  async updatePaymentSummary(
    id: string,
    data: PaymentSummaryUpdate,
  ): Promise<IOrder | null> {
    return OrderModel.findByIdAndUpdate(
      id,
      {
        paidAmount: data.paidAmount,
        paymentStatus: data.paymentStatus,
      },
      { new: true },
    ).exec();
  }

  async markProgressNotified(id: string, at: Date): Promise<IOrder | null> {
    return OrderModel.findByIdAndUpdate(
      id,
      { progressNotifiedAt: at },
      { new: true },
    ).exec();
  }

  async markReadyNotified(id: string, at: Date): Promise<IOrder | null> {
    return OrderModel.findByIdAndUpdate(
      id,
      { readyNotifiedAt: at },
      { new: true },
    ).exec();
  }
}
