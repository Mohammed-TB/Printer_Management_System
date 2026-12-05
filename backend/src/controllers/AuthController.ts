import { Request, Response } from "express";
import { AuthService } from "../services/AuthService";
import { UnauthorizedError } from "../utils/errors";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.register({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      phone: req.body.phone,
      countryCode: req.body.countryCode,
    });

    res.status(201).json({
      success: true,
      data: {
        user: result.user.toJSON(),
        token: result.token,
      },
    });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.login({
      email: req.body.email,
      password: req.body.password,
    });

    res.status(200).json({
      success: true,
      data: {
        user: result.user.toJSON(),
        token: result.token,
      },
    });
  };

  me = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError("Authentication required");
    }
    // الـ middleware قد وضع req.user. نعيده كما هو.
    res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  };
}
