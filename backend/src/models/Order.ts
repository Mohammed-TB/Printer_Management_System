import { Schema, model, Document, Types } from "mongoose";
import type { OrderStatus, PaymentStatus, DeliveryMethod } from "./types";

export interface IOrder extends Document {
  id: string;
  customerId: Types.ObjectId;
  status: OrderStatus;

  estimatedTotal: number;
  discountAmount: number;
  deliveryFee: number;
  finalTotal: number | null;

  paidAmount: number;
  paymentStatus: PaymentStatus;

  deliveryMethod: DeliveryMethod;
  deliveryAddress: string | null;

  progressNotifiedAt: Date | null;
  readyNotifiedAt: Date | null;

  cancelledAt: Date | null;
  cancelReason: string | null;

  customerNameSnapshot: string;
  customerPhoneSnapshot: string;

  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["pending", "progress", "ready", "delivered", "cancelled"],
      default: "pending",
      required: true,
      index: true,
    },

    // المبالغ
    estimatedTotal: {
      type: Number,
      required: true,
      min: [0, "Estimated total cannot be negative"],
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: [0, "Discount cannot be negative"],
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: [0, "Delivery fee cannot be negative"],
    },
    finalTotal: {
      type: Number,
      default: null,
      min: [0, "Final total cannot be negative"],
    },

    paidAmount: {
      type: Number,
      default: 0,
      min: [0, "Paid amount cannot be negative"],
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "partial", "paid"],
      default: "unpaid",
      required: true,
    },

    // التوصيل
    deliveryMethod: {
      type: String,
      enum: ["pickup", "delivery"],
      default: "pickup",
      required: true,
    },
    deliveryAddress: {
      type: String,
      default: null,
      trim: true,
    },

    // الإشعارات
    progressNotifiedAt: {
      type: Date,
      default: null,
    },
    readyNotifiedAt: {
      type: Date,
      default: null,
    },

    // الإلغاء
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancelReason: {
      type: String,
      default: null,
      trim: true,
    },

    // snapshot بيانات العميل
    customerNameSnapshot: {
      type: String,
      required: true,
      trim: true,
    },
    customerPhoneSnapshot: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: any) => {
        ret.id = ret._id?.toString();
        delete ret._id;
        return ret;
      },
    },
  },
);

// فهارس
orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export const OrderModel = model<IOrder>("Order", orderSchema);
