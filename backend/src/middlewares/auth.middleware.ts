import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/AuthService";
import { UnauthorizedError } from "../utils/errors";

/**
 * يتحقق من JWT في Authorization header.
 * يضع req.user = { id, role, email }.
 */
export function authMiddleware(authService: AuthService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const header = req.headers.authorization;
      if (!header || !header.startsWith("Bearer ")) {
        throw new UnauthorizedError("Missing or invalid Authorization header");
      }

      const token = header.slice("Bearer ".length).trim();
      if (!token) {
        throw new UnauthorizedError("Missing token");
      }

      const payload = authService.verifyToken(token);

      req.user = {
        id: payload.sub,
        role: payload.role as any,
        email: payload.email,
      };

      next();
    } catch (err) {
      next(err);
    }
  };
}
