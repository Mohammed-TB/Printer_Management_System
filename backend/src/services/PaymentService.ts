import { IPaymentRepository } from "../repositories/IPaymentRepository";
import { IOrderRepository } from "../repositories/IOrderRepository";
import { IPayment } from "../models/Payment";
import { IOrder } from "../models/Order";
import { BadRequestError, NotFoundError } from "../utils/errors";
import { logger } from "../utils/logger";
import { roundMoney } from "../utils/money";
import type { PaymentMethod, PaymentStatus } from "../models/types";

export interface RecordPaymentInput {
  orderId: string;
  amount: number;
  method: PaymentMethod;
  receivedBy: string;
  note?: string | null;
}

export interface PaymentResult {
  payment: IPayment;
  orderSummary: {
    finalTotal: number;
    paidAmount: number;
    remaining: number;
    paymentStatus: PaymentStatus;
  };
}

export class PaymentService {
  constructor(
    private readonly paymentRepo: IPaymentRepository,
    private readonly orderRepo: IOrderRepository,
  ) {}

  // ============================================================
  // تسجيل دفعة
  // ============================================================
  async recordPayment(input: RecordPaymentInput): Promise<PaymentResult> {
    const amount = roundMoney(input.amount);

    if (amount <= 0) {
      throw new BadRequestError("Payment amount must be positive");
    }

    const order = await this.orderRepo.findById(input.orderId);
    if (!order) throw new NotFoundError("Order not found");

    if (order.finalTotal == null) {
      throw new BadRequestError(
        "Cannot record payment before order total is finalized (order must be ready)",
      );
    }

    if (order.status === "cancelled") {
      throw new BadRequestError("Cannot record payment for a cancelled order");
    }

    const alreadyPaid = await this.paymentRepo.sumByOrderId(order.id);
    const remaining = roundMoney(order.finalTotal - alreadyPaid);

    if (amount > remaining) {
      throw new BadRequestError(
        `Payment exceeds remaining amount. Remaining: ${remaining}`,
      );
    }

    const payment = await this.paymentRepo.create({
      orderId: order.id,
      amount,
      method: input.method,
      receivedBy: input.receivedBy,
      note: input.note ?? null,
    });

    const newPaid = roundMoney(alreadyPaid + amount);
    const newStatus: PaymentStatus =
      newPaid <= 0
        ? "unpaid"
        : newPaid >= order.finalTotal
          ? "paid"
          : "partial";

    await this.orderRepo.updatePaymentSummary(order.id, {
      paidAmount: newPaid,
      paymentStatus: newStatus,
    });

    logger.info("[Payment] Recorded", {
      orderId: order.id,
      paymentId: payment.id,
      amount,
      newPaid,
      newStatus,
    });

    return {
      payment,
      orderSummary: {
        finalTotal: order.finalTotal,
        paidAmount: newPaid,
        remaining: roundMoney(order.finalTotal - newPaid),
        paymentStatus: newStatus,
      },
    };
  }

  // ============================================================
  // جلب دفعات طلب
  // ============================================================
  async getOrderPayments(orderId: string): Promise<IPayment[]> {
    return this.paymentRepo.findByOrderId(orderId);
  }

  // ============================================================
  // حذف دفعة (تصحيح خطأ)
  // ============================================================
  async deletePayment(paymentId: string): Promise<void> {
    // نحتاج معرفة orderId قبل الحذف
    // (نفترض أن الـ repository يعيد الدفعة قبل حذفها — سنضيف دالة لاحقاً إن لزم)
    // حالياً: نحذف ثم نعيد حساب ملخص الطلب
    // ملاحظة: هذه العملية نادرة، ويمكن تحسينها لاحقاً.
    throw new BadRequestError("Deleting payments is not supported yet");
  }
}
