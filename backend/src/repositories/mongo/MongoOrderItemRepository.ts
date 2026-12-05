import { OrderItemModel, IOrderItem } from "../../models/OrderItem";
import {
  IOrderItemRepository,
  CreateOrderItemData,
} from "../IOrderItemRepository";

export class MongoOrderItemRepository implements IOrderItemRepository {
  async createMany(items: CreateOrderItemData[]): Promise<IOrderItem[]> {
    if (items.length === 0) return [];
    return OrderItemModel.insertMany(items) as unknown as IOrderItem[];
  }

  async create(data: CreateOrderItemData): Promise<IOrderItem> {
    return OrderItemModel.create(data);
  }

  async findByOrderId(orderId: string): Promise<IOrderItem[]> {
    return OrderItemModel.find({ orderId }).sort({ createdAt: 1 }).exec();
  }

  async deleteByOrderId(orderId: string): Promise<number> {
    const result = await OrderItemModel.deleteMany({ orderId }).exec();
    return result.deletedCount ?? 0;
  }
}
