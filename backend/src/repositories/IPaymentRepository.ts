import { IPayment } from "../models/Payment";
import type { PaymentMethod } from "../models/types";

export interface CreatePaymentData {
  orderId: string;
  amount: number;
  method: PaymentMethod;
  receivedBy: string;
  note?: string | null;
  paidAt?: Date;
}

export interface IPaymentRepository {
  create(data: CreatePaymentData): Promise<IPayment>;
  findByOrderId(orderId: string): Promise<IPayment[]>;
  sumByOrderId(orderId: string): Promise<number>;
  deleteById(id: string): Promise<boolean>;
}
