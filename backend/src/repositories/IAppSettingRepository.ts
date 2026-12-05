import { IAppSetting } from "../models/AppSetting";

export interface IAppSettingRepository {
  findByKey(key: string): Promise<IAppSetting | null>;
  findAll(): Promise<IAppSetting[]>;
  upsert(
    key: string,
    value: any,
    updatedBy: string | null,
  ): Promise<IAppSetting>;
  deleteByKey(key: string): Promise<boolean>;
}
