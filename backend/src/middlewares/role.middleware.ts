import { Request, Response, NextFunction } from "express";
import { ForbiddenError, UnauthorizedError } from "../utils/errors";
import type { UserRole } from "../models/types";

/**
 * يتحقق أن المستخدم الحالي يملك أحد الأدوار المسموحة.
 * يجب استخدامه بعد authMiddleware.
 */
export function requireRole(...allowed: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      if (!allowed.includes(req.user.role)) {
        throw new ForbiddenError(
          `This action requires one of: ${allowed.join(", ")}`,
        );
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
