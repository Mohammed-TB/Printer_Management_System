import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { IUserRepository } from "../repositories/IUserRepository";
import { UserService } from "./UserService";
import { env } from "../config/env";
import {
  UnauthorizedError,
  BadRequestError,
  ConflictError,
} from "../utils/errors";
import type { IUser } from "../models/User";
import type { CountryCode } from "libphonenumber-js";

const SALT_ROUNDS = 10;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  countryCode?: CountryCode;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: IUser;
  token: string;
}

export interface JwtPayload {
  sub: string;
  role: string;
  email: string;
}

export class AuthService {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly userService: UserService,
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    this.validatePassword(input.password);

    const exists = await this.userRepo.existsByEmail(input.email);
    if (exists) throw new ConflictError("Email already registered");

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    const user = await this.userService.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
      phone: input.phone,
      countryCode: input.countryCode ?? "YE",
      role: "customer",
    });

    const token = this.signToken(user);
    return { user, token };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.userRepo.findByEmailWithPassword(input.email);
    if (!user) throw new UnauthorizedError("Invalid email or password");

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) throw new UnauthorizedError("Invalid email or password");

    const token = this.signToken(user);
    // نزيل passwordHash من الكائن قبل إرجاعه
    const safeUser = await this.userRepo.findById(user.id);
    if (!safeUser) throw new UnauthorizedError("User not found");

    return { user: safeUser, token };
  }

  private signToken(user: IUser): string {
    const payload: JwtPayload = {
      sub: user.id,
      role: user.role,
      email: user.email,
    };
    const options: SignOptions = {
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    };
    return jwt.sign(payload, env.jwtSecret, options);
  }

  verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, env.jwtSecret) as JwtPayload;
    } catch {
      throw new UnauthorizedError("Invalid or expired token");
    }
  }

  private validatePassword(password: string): void {
    if (!password || password.length < 6) {
      throw new BadRequestError("Password must be at least 6 characters");
    }
  }
}
