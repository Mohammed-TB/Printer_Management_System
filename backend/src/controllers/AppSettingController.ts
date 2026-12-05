import { Request, Response } from "express";
import { AppSettingService, SETTING_KEYS } from "../services/AppSettingService";
import { UnauthorizedError } from "../utils/errors";

export class AppSettingController {
  constructor(private readonly appSettingService: AppSettingService) {}

  /**
   * GET /settings
   * يعيد كل الإعدادات. admin/employee فقط (تحتوي معلومات حساسة مثل سعر التغليف).
   */
  getAll = async (_req: Request, res: Response): Promise<void> => {
    const settings = await this.appSettingService.getAll();

    res.status(200).json({
      success: true,
      data: { settings },
    });
  };

  /**
   * GET /settings/packaging-price
   * يعيد سعر التغليف الحالي. متاح للجميع (العميل يحتاج معرفته).
   */
  getPackagingPrice = async (_req: Request, res: Response): Promise<void> => {
    const price = await this.appSettingService.getPackagingPrice();

    res.status(200).json({
      success: true,
      data: { packagingPricePerCopy: price },
    });
  };

  /**
   * PUT /settings/packaging-price
   * body: { price }
   * admin فقط.
   */
  setPackagingPrice = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    await this.appSettingService.setPackagingPrice(req.body.price, req.user.id);

    res.status(200).json({
      success: true,
      data: { packagingPricePerCopy: req.body.price },
    });
  };

  /**
   * GET /settings/whatsapp-templates
   * admin/employee فقط.
   */
  getWhatsAppTemplates = async (
    _req: Request,
    res: Response,
  ): Promise<void> => {
    const templates = await this.appSettingService.getWhatsAppTemplates();

    res.status(200).json({
      success: true,
      data: { templates },
    });
  };

  /**
   * PUT /settings/whatsapp-templates
   * body: { progress, ready }
   * admin فقط.
   */
  setWhatsAppTemplates = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    await this.appSettingService.setWhatsAppTemplates(
      {
        progress: req.body.progress,
        ready: req.body.ready,
      },
      req.user.id,
    );

    res.status(200).json({
      success: true,
      data: {
        templates: {
          progress: req.body.progress,
          ready: req.body.ready,
        },
      },
    });
  };
}
