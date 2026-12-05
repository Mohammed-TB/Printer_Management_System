import { IOrder } from "../models/Order";
import type {
  OrderStatus,
  DeliveryMethod,
  PaymentStatus,
} from "../models/types";

export interface CreateOrderData {
  customerId: string;
  estimatedTotal: number;
  deliveryMethod: DeliveryMethod;
  deliveryAddress: string | null;
  customerNameSnapshot: string;
  customerPhoneSnapshot: string;
}

export interface OrderListFilters {
  customerId?: string;
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export interface OrderListResult {
  orders: IOrder[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaymentSummaryUpdate {
  paidAmount: number;
  paymentStatus: PaymentStatus;
}

export interface FinalFeesUpdate {
  discountAmount: number;
  deliveryFee: number;
  finalTotal: number;
}

export interface IOrderRepository {
  create(data: CreateOrderData): Promise<IOrder>;
  findById(id: string): Promise<IOrder | null>;
  findByIdWithItems(id: string): Promise<IOrder | null>;
  findMany(filters: OrderListFilters): Promise<OrderListResult>;

  updateStatus(
    id: string,
    status: OrderStatus,
    extra?: {
      cancelledAt?: Date | null;
      cancelReason?: string | null;
    },
  ): Promise<IOrder | null>;

  updateFinalFees(id: string, data: FinalFeesUpdate): Promise<IOrder | null>;
  updatePaymentSummary(
    id: string,
    data: PaymentSummaryUpdate,
  ): Promise<IOrder | null>;

  markProgressNotified(id: string, at: Date): Promise<IOrder | null>;
  markReadyNotified(id: string, at: Date): Promise<IOrder | null>;
}
