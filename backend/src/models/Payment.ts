import { Schema, model, Document, Types } from "mongoose";
import type { PaymentMethod } from "./types";

export interface IPayment extends Document {
  id: string;
  orderId: Types.ObjectId;
  amount: number;
  method: PaymentMethod;
  receivedBy: Types.ObjectId;
  note: string | null;
  paidAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0.01, "Payment amount must be positive"],
    },
    method: {
      type: String,
      enum: ["cash", "bank_transfer", "card"],
      default: "cash",
      required: true,
    },
    receivedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    note: {
      type: String,
      default: null,
      trim: true,
      maxlength: [500, "Note must be at most 500 characters"],
    },
    paidAt: {
      type: Date,
      default: Date.now,
      required: true,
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
paymentSchema.index({ orderId: 1, paidAt: -1 });
paymentSchema.index({ receivedBy: 1, paidAt: -1 });

export const PaymentModel = model<IPayment>("Payment", paymentSchema);
