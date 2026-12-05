import { IAppSettingRepository } from "../repositories/IAppSettingRepository";
import { NotFoundError } from "../utils/errors";

/** المفاتيح المعروفة — لتجنب الأخطاء الإملائية */
export const SETTING_KEYS = {
  PACKAGING_PRICE_PER_COPY: "packagingPricePerCopy",
  WHATSAPP_TEMPLATES: "whatsapp_templates",
  MAX_FILE_SIZE_MB: "maxFileSizeMB",
} as const;

export interface WhatsAppTemplates {
  /** قالب رسالة "قيد التحضير" — يدعم {{orderId}}, {{customerName}} */
  progress: string;
  /** قالب رسالة "جاهز" — يدعم {{orderId}}, {{customerName}}, {{finalTotal}} */
  ready: string;
}

const DEFAULT_TEMPLATES: WhatsAppTemplates = {
  progress:
    "مرحباً {{customerName}}، طلبك رقم {{orderId}} قيد التحضير حالياً. سنوافيك عند جاهزيته.",
  ready:
    "مرحباً {{customerName}}، طلبك رقم {{orderId}} جاهز للاستلام. المبلغ النهائي: {{finalTotal}}.",
};

export class AppSettingService {
  constructor(private readonly settingRepo: IAppSettingRepository) {}

  /**
   * يعيد سعر التغليف لكل نسخة.
   * يرمي NotFoundError إذا لم يُضبط بعد (يجب على admin ضبطه من التطبيق).
   */
  async getPackagingPrice(): Promise<number> {
    const setting = await this.settingRepo.findByKey(
      SETTING_KEYS.PACKAGING_PRICE_PER_COPY,
    );
    if (!setting || typeof setting.value !== "number") {
      throw new NotFoundError(
        "Packaging price is not configured. Please set it from the app.",
      );
    }
    return setting.value;
  }

  async setPackagingPrice(price: number, updatedBy: string): Promise<void> {
    if (price < 0) {
      throw new Error("Packaging price cannot be negative");
    }
    await this.settingRepo.upsert(
      SETTING_KEYS.PACKAGING_PRICE_PER_COPY,
      price,
      updatedBy,
    );
  }

  /**
   * يعيد قوالب الواتساب. إن لم تكن مضبوطة، يعيد الافتراضية.
   * لا يرمي خطأً — القوالب الافتراضية كافية للعمل.
   */
  async getWhatsAppTemplates(): Promise<WhatsAppTemplates> {
    const setting = await this.settingRepo.findByKey(
      SETTING_KEYS.WHATSAPP_TEMPLATES,
    );
    if (!setting || typeof setting.value !== "object" || !setting.value) {
      return DEFAULT_TEMPLATES;
    }
    return {
      progress: setting.value.progress ?? DEFAULT_TEMPLATES.progress,
      ready: setting.value.ready ?? DEFAULT_TEMPLATES.ready,
    };
  }

  async setWhatsAppTemplates(
    templates: WhatsAppTemplates,
    updatedBy: string,
  ): Promise<void> {
    await this.settingRepo.upsert(
      SETTING_KEYS.WHATSAPP_TEMPLATES,
      templates,
      updatedBy,
    );
  }

  /**
   * يعيد كل الإعدادات (للعرض في التطبيق).
   */
  async getAll(): Promise<Array<{ key: string; value: any }>> {
    const settings = await this.settingRepo.findAll();
    return settings.map((s) => ({ key: s.key, value: s.value }));
  }
}
