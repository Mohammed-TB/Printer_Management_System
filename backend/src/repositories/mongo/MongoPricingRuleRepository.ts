import { PricingRuleModel, IPricingRule } from "../../models/PricingRule";
import {
  IPricingRuleRepository,
  UpsertPricingRuleData,
} from "../IPricingRuleRepository";
import type { PaperSize, ColorMode } from "../../models/types";

export class MongoPricingRuleRepository implements IPricingRuleRepository {
  async findAll(): Promise<IPricingRule[]> {
    return PricingRuleModel.find().sort({ paperSize: 1, colorMode: 1 }).exec();
  }

  async findByKey(
    paperSize: PaperSize,
    colorMode: ColorMode,
  ): Promise<IPricingRule | null> {
    return PricingRuleModel.findOne({ paperSize, colorMode }).exec();
  }

  async upsert(data: UpsertPricingRuleData): Promise<IPricingRule> {
    return PricingRuleModel.findOneAndUpdate(
      { paperSize: data.paperSize, colorMode: data.colorMode },
      {
        $set: {
          pricePerPage: data.pricePerPage,
          updatedBy: data.updatedBy,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).exec() as Promise<IPricingRule>;
  }

  async updateById(
    id: string,
    pricePerPage: number,
    updatedBy: string,
  ): Promise<IPricingRule | null> {
    return PricingRuleModel.findByIdAndUpdate(
      id,
      { pricePerPage, updatedBy },
      { new: true },
    ).exec();
  }
}
