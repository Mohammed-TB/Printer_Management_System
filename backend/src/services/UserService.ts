import { IUserRepository } from "../repositories/IUserRepository";
import { IUser } from "../models/User";
import { PhoneValidationService } from "./PhoneValidationService";
import { NotFoundError, ConflictError, BadRequestError } from "../utils/errors";
import type { CountryCode } from "libphonenumber-js";
import type { UserRole } from "../models/types";

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string | null;
  countryCode?: CountryCode;
  role?: UserRole;
}

export class UserService {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly phoneValidation: PhoneValidationService,
  ) {}

  async createUser(input: CreateUserInput): Promise<IUser> {
    const exists = await this.userRepo.existsByEmail(input.email);
    if (exists) {
      throw new ConflictError("Email already registered");
    }

    let normalizedPhone: string | null = null;
    if (input.phone) {
      normalizedPhone = this.phoneValidation.normalize(
        input.phone,
        input.countryCode ?? "YE",
      );
    }

    return this.userRepo.create({
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      phone: normalizedPhone,
      role: input.role ?? "customer",
    });
  }

  async getUserById(id: string): Promise<IUser> {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  async getUserByEmail(email: string): Promise<IUser | null> {
    return this.userRepo.findByEmail(email);
  }

  /**
   * يضبط رقم هاتف المستخدم (يُطلب إجبارياً عند أول طلب).
   * إن كان الرقم موجوداً مسبقاً، نسمح بتحديثه.
   */
  async setPhone(
    userId: string,
    rawPhone: string,
    countryCode: CountryCode = "YE",
  ): Promise<IUser> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundError("User not found");

    const normalized = this.phoneValidation.normalize(rawPhone, countryCode);
    const updated = await this.userRepo.updatePhone(userId, normalized);
    if (!updated) throw new NotFoundError("User not found");
    return updated;
  }

  /**
   * يتحقق أن المستخدم يملك رقماً محفوظاً، وإلا يرمي خطأً.
   * يُستخدم في OrderService قبل إنشاء الطلب.
   */
  async ensurePhoneExists(userId: string): Promise<string> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundError("User not found");
    if (!user.phone) {
      throw new BadRequestError(
        "Phone number is required before placing an order. Please set it first.",
      );
    }
    return user.phone;
  }
}
