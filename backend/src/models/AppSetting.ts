import { Schema, model, Document, Types } from "mongoose";

export interface IAppSetting extends Document {
  key: string;
  value: any;
  updatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const appSettingSchema = new Schema<IAppSetting>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    value: {
      type: Schema.Types.Mixed,
      required: true,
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

export const AppSettingModel = model<IAppSetting>(
  "AppSetting",
  appSettingSchema,
);

// المفاتيح المتوقعة (للمرجعية):
// - packagingPricePerCopy: number
// - whatsapp_templates: { progress: string, ready: string }
// - maxFileSizeMB: number
