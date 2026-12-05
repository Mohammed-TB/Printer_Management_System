import { IPricingRuleRepository } from "../repositories/IPricingRuleRepository";
import { AppSettingService } from "./AppSettingService";
import { BadRequestError, NotFoundError } from "../utils/errors";
import { roundMoney } from "../utils/money";
import type { PaperSize, ColorMode } from "../models/types";

export interface PricingInput {
  paperSize: PaperSize;
  colorMode: ColorMode;
  copies: number;
  hasPackaging: boolean;
  pageCount: number;
}

export interface PricingResult {
  pricePerPage: number;
  packagingPrice: number;
  lineTotal: number;
}

export class PricingService {
  constructor(
    private readonly pricingRuleRepo: IPricingRuleRepository,
    private readonly appSettingService: AppSettingService,
  ) {}

  async calculateItemPrice(input: PricingInput): Promise<PricingResult> {
    if (input.copies < 1) {
      throw new BadRequestError("Copies must be at least 1");
    }
    if (input.pageCount < 1) {
      throw new BadRequestError("Page count must be at least 1");
    }

    const [rule, packagingPrice] = await Promise.all([
      this.pricingRuleRepo.findByKey(input.paperSize, input.colorMode),
      this.appSettingService.getPackagingPrice(),
    ]);

    if (!rule) {
      throw new NotFoundError(
        `Pricing rule not configured for ${input.paperSize} / ${input.colorMode}`,
      );
    }

    const pagesCost = input.pageCount * rule.pricePerPage * input.copies;
    const packagingCost = input.hasPackaging
      ? packagingPrice * input.copies
      : 0;

    return {
      pricePerPage: rule.pricePerPage,
      packagingPrice,
      lineTotal: roundMoney(pagesCost + packagingCost),
    };
  }

  calculateEstimatedTotal(items: Array<{ lineTotal: number }>): number {
    return roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));
  }
}
