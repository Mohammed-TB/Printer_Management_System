import { INotificationService } from "../infrastructure/notifications/INotificationService";
import { AppSettingService } from "./AppSettingService";
import { logger } from "../utils/logger";

export interface OrderNotificationContext {
  orderId: string;
  customerName: string;
  customerPhone: string;
  finalTotal?: number | null;
}

export interface SendResult {
  sent: boolean;
  error?: string;
}

export class NotificationService {
  constructor(
    private readonly notifier: INotificationService,
    private readonly appSettingService: AppSettingService,
  ) {}

  /**
   * يرسل إشعار "قيد التحضير" للعميل.
   */
  async notifyProgress(ctx: OrderNotificationContext): Promise<SendResult> {
    return this.send("progress", ctx);
  }

  /**
   * يرسل إشعار "جاهز" للعميل.
   */
  async notifyReady(ctx: OrderNotificationContext): Promise<SendResult> {
    return this.send("ready", ctx);
  }

  private async send(
    templateKey: "progress" | "ready",
    ctx: OrderNotificationContext,
  ): Promise<SendResult> {
    const templates = await this.appSettingService.getWhatsAppTemplates();
    const template = templates[templateKey];

    const message = this.render(template, ctx);

    const result = await this.notifier.sendWhatsApp({
      phone: ctx.customerPhone,
      message,
    });

    if (!result.success) {
      logger.warn("[Notification] WhatsApp send failed", {
        orderId: ctx.orderId,
        templateKey,
        error: result.error,
      });
      return { sent: false, error: result.error };
    }

    logger.info("[Notification] WhatsApp sent", {
      orderId: ctx.orderId,
      templateKey,
      messageId: result.messageId,
    });

    return { sent: true };
  }

  /**
   * يستبدل {{variables}} في القالب.
   */
  private render(template: string, ctx: OrderNotificationContext): string {
    return template
      .replace(/\{\{orderId\}\}/g, ctx.orderId)
      .replace(/\{\{customerName\}\}/g, ctx.customerName)
      .replace(
        /\{\{finalTotal\}\}/g,
        ctx.finalTotal != null ? String(ctx.finalTotal) : "",
      );
  }
}
