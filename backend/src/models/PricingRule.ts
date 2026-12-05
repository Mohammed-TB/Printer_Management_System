import { Schema, model, Document, Types } from "mongoose";
import type { PaperSize, ColorMode } from "./types";

export interface IPricingRule extends Document {
  paperSize: PaperSize;
  colorMode: ColorMode;
  pricePerPage: number;
  updatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const pricingRuleSchema = new Schema<IPricingRule>(
  {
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
    pricePerPage: {
      type: Number,
      required: true,
      min: [0, "Price per page cannot be negative"],
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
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

// فريد لكل تركيبة (A4+color, A4+bw, A3+color, A3+bw)
pricingRuleSchema.index({ paperSize: 1, colorMode: 1 }, { unique: true });

export const PricingRuleModel = model<IPricingRule>(
  "PricingRule",
  pricingRuleSchema,
);
