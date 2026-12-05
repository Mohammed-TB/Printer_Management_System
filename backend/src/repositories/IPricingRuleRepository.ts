import { IPricingRule } from "../models/PricingRule";
import type { PaperSize, ColorMode } from "../models/types";

export interface UpsertPricingRuleData {
  paperSize: PaperSize;
  colorMode: ColorMode;
  pricePerPage: number;
  updatedBy: string | null;
}

export interface IPricingRuleRepository {
  findAll(): Promise<IPricingRule[]>;
  findByKey(
    paperSize: PaperSize,
    colorMode: ColorMode,
  ): Promise<IPricingRule | null>;
  upsert(data: UpsertPricingRuleData): Promise<IPricingRule>;
  updateById(
    id: string,
    pricePerPage: number,
    updatedBy: string,
  ): Promise<IPricingRule | null>;
}
