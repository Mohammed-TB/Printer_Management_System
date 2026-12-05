import { Request, Response } from "express";
import { UserService } from "../services/UserService";
import { UnauthorizedError } from "../utils/errors";

export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * إضافة/تحديث رقم الهاتف للمستخدم الحالي.
   * يُطلب إجبارياً قبل أول طلب.
   */
  setMyPhone = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const user = await this.userService.setPhone(
      req.user.id,
      req.body.phone,
      req.body.countryCode ?? "YE",
    );

    res.status(200).json({
      success: true,
      data: { user: user.toJSON() },
    });
  };

  getMyProfile = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const user = await this.userService.getUserById(req.user.id);

    res.status(200).json({
      success: true,
      data: { user: user.toJSON() },
    });
  };
}
