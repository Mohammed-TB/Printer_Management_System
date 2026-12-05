import { Request, Response } from "express";
import { PaymentService } from "../services/PaymentService";
import { UnauthorizedError, BadRequestError } from "../utils/errors";
import { getRouteParam } from "../utils/routeParams";

export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * POST /orders/:orderId/payments
   * body: { amount, method, note? }
   */
  record = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const result = await this.paymentService.recordPayment({
      orderId: getRouteParam(req, "orderId"),
      amount: req.body.amount,
      method: req.body.method,
      receivedBy: req.user.id,
      note: req.body.note ?? null,
    });

    res.status(201).json({
      success: true,
      data: {
        payment: result.payment.toJSON(),
        orderSummary: result.orderSummary,
      },
    });
  };

  /**
   * GET /orders/:orderId/payments
   */
  listByOrder = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError("Authentication required");

    const payments = await this.paymentService.getOrderPayments(
      getRouteParam(req, "orderId"),
    );

    res.status(200).json({
      success: true,
      data: {
        payments: payments.map((p) => p.toJSON()),
      },
    });
  };
}
