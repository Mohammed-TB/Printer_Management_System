import { IUser } from "../models/User";
import type { UserRole } from "../models/types";

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string | null;
  role?: UserRole;
}

export interface IUserRepository {
  create(data: CreateUserData): Promise<IUser>;
  findById(id: string): Promise<IUser | null>;
  findByEmail(email: string): Promise<IUser | null>;
  findByEmailWithPassword(email: string): Promise<IUser | null>;
  findByPhone(phone: string): Promise<IUser | null>;
  updatePhone(userId: string, phone: string): Promise<IUser | null>;
  updateById(userId: string, data: Partial<IUser>): Promise<IUser | null>;
  existsByEmail(email: string): Promise<boolean>;
}
