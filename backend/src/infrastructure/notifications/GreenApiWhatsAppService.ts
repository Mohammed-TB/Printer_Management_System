import axios, { AxiosError } from "axios";
import { env } from "../../config/env";
import {
  INotificationService,
  SendWhatsAppInput,
  SendWhatsAppResult,
} from "./INotificationService";
import { logger } from "../../utils/logger";
import { stripPhoneDigits, hasPlausibleLength } from "../../utils/phone";

export class GreenApiWhatsAppService implements INotificationService {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = `${env.greenApi.baseUrl}/waInstance${env.greenApi.instanceId}`;
  }

  async sendWhatsApp(input: SendWhatsAppInput): Promise<SendWhatsAppResult> {
    const phone = this.normalizePhone(input.phone);
    if (!phone) {
      return { success: false, error: "Invalid phone number" };
    }

    const chatId = `${phone}@c.us`;
    const url = `${this.baseUrl}/sendMessage/${env.greenApi.token}`;

    try {
      const response = await axios.post(
        url,
        { chatId, message: input.message },
        { timeout: 15000 },
      );

      return {
        success: true,
        messageId: response.data?.idMessage,
      };
    } catch (err) {
      const axiosErr = err as AxiosError;
      const errorMsg =
        (axiosErr.response?.data as any)?.message ||
        axiosErr.message ||
        "Unknown error";

      logger.error("[GreenAPI] Failed to send WhatsApp", {
        phone,
        error: errorMsg,
      });

      return { success: false, error: errorMsg };
    }
  }

  /**
   * يحوّل الرقم إلى صيغة Green API (أرقام فقط، بدون + أو مسافات).
   * يتوقع رقماً بصيغة دولية (مثل 967771234567).
   */
  private normalizePhone(raw: string): string | null {
    if (!hasPlausibleLength(raw)) return null;
    return stripPhoneDigits(raw);
  }
}
