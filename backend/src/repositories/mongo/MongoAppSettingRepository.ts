import { AppSettingModel, IAppSetting } from "../../models/AppSetting";
import { IAppSettingRepository } from "../IAppSettingRepository";

export class MongoAppSettingRepository implements IAppSettingRepository {
  async findByKey(key: string): Promise<IAppSetting | null> {
    return AppSettingModel.findOne({ key }).exec();
  }

  async findAll(): Promise<IAppSetting[]> {
    return AppSettingModel.find().exec();
  }

  async upsert(
    key: string,
    value: any,
    updatedBy: string | null,
  ): Promise<IAppSetting> {
    return AppSettingModel.findOneAndUpdate(
      { key },
      { $set: { value, updatedBy } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).exec() as Promise<IAppSetting>;
  }

  async deleteByKey(key: string): Promise<boolean> {
    const result = await AppSettingModel.deleteOne({ key }).exec();
    return result.deletedCount > 0;
  }
}
