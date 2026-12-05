import { UserModel, IUser } from "../../models/User";
import { IUserRepository, CreateUserData } from "../IUserRepository";

export class MongoUserRepository implements IUserRepository {
  async create(data: CreateUserData): Promise<IUser> {
    return UserModel.create(data);
  }

  async findById(id: string): Promise<IUser | null> {
    return UserModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findByEmailWithPassword(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase() })
      .select("+passwordHash")
      .exec();
  }

  async findByPhone(phone: string): Promise<IUser | null> {
    return UserModel.findOne({ phone }).exec();
  }

  async updatePhone(userId: string, phone: string): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(userId, { phone }, { new: true }).exec();
  }

  async updateById(
    userId: string,
    data: Partial<IUser>,
  ): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(userId, data, { new: true }).exec();
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await UserModel.countDocuments({
      email: email.toLowerCase(),
    });
    return count > 0;
  }
}
