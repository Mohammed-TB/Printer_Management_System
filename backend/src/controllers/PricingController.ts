import { Request, Response } from "express";
import { IPricingRuleRepository } from "../repositories/IPricingRuleRepository";
import { UnauthorizedError } from "../utils/errors";
import type { PaperSize, ColorMode } from "../models/types";

export class PricingController {
  constructor(private readonly pricingRuleRepo: IPricingRuleRepository) {}

  /**
   * GET /pricing
   * يعيد كل قواعد التسعير. متاح للجميع (حتى العميل يرى الأسعار).
   */
  list = async (_req: Request, res: Response): Promise<void> => {
    const rules = await this.pricingRuleRepo.findAll();

    res.status(200).json({
      success: true,
      data: {
        rules: rules.map((r) => r.toJSON()),
      },
    });
  };

  /**
   * PUT /pricing
   * body: { paperSize, colorMode, pricePerPage }
   * admin فقط. upsert — ينشئ إن لم يوجد، يحدّث إن وجد.
   */
  upsert = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const rule = await this.pricingRuleRepo.upsert({
      paperSize: req.body.paperSize as PaperSize,
      colorMode: req.body.colorMode as ColorMode,
      pricePerPage: req.body.pricePerPage,
      updatedBy: req.user.id,
    });

    res.status(200).json({
      success: true,
      data: { rule: rule.toJSON() },
    });
  };
}
