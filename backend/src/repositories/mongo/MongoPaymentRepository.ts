import { PaymentModel, IPayment } from "../../models/Payment";
import { IPaymentRepository, CreatePaymentData } from "../IPaymentRepository";
import { Types } from "mongoose";

export class MongoPaymentRepository implements IPaymentRepository {
  async create(data: CreatePaymentData): Promise<IPayment> {
    return PaymentModel.create(data);
  }

  async findByOrderId(orderId: string): Promise<IPayment[]> {
    return PaymentModel.find({ orderId }).sort({ paidAt: -1 }).exec();
  }

  async sumByOrderId(orderId: string): Promise<number> {
    const result = await PaymentModel.aggregate([
      { $match: { orderId: new Types.ObjectId(orderId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]).exec();

    return result[0]?.total ?? 0;
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await PaymentModel.findByIdAndDelete(id).exec();
    return result !== null;
  }
}
