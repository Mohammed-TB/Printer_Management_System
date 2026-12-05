import { Schema, model, Document, Types } from "mongoose";
import type { PaperSize, ColorMode } from "./types";

export interface IOrderItem extends Document {
  orderId: Types.ObjectId;

  originalFileName: string;
  storageKey: string;
  fileUrl: string;
  fileSizeBytes: number;
  pageCount: number;

  paperSize: PaperSize;
  colorMode: ColorMode;
  copies: number;
  hasPackaging: boolean;

  pricePerPageSnapshot: number;
  packagingPriceSnapshot: number;
  lineTotal: number;

  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    // الملف
    originalFileName: {
      type: String,
      required: true,
      trim: true,
    },
    storageKey: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileSizeBytes: {
      type: Number,
      required: true,
      min: [1, "File size must be positive"],
    },
    pageCount: {
      type: Number,
      required: true,
      min: [1, "Page count must be at least 1"],
    },

    // المواصفات
    paperSize: {
      type: String,
      enum: ["A4", "A3"],
      required: true,
    },
    colorMode: {
      type: String,
      enum: ["color", "bw"],
      required: true,
    },
    copies: {
      type: Number,
      required: true,
      min: [1, "Copies must be at least 1"],
    },
    hasPackaging: {
      type: Boolean,
      default: false,
    },

    // الأسعار snapshot
    pricePerPageSnapshot: {
      type: Number,
      required: true,
      min: [0, "Price per page cannot be negative"],
    },
    packagingPriceSnapshot: {
      type: Number,
      required: true,
      min: [0, "Packaging price cannot be negative"],
    },
    lineTotal: {
      type: Number,
      required: true,
      min: [0, "Line total cannot be negative"],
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

export const OrderItemModel = model<IOrderItem>("OrderItem", orderItemSchema);
