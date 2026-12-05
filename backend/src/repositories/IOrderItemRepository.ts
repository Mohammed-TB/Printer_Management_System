import { IOrderItem } from "../models/OrderItem";
import type { PaperSize, ColorMode } from "../models/types";

export interface CreateOrderItemData {
  orderId: string;
  originalFileName: string;
  storageKey: string;
  fileUrl: string;
  fileSizeBytes: number;
  pageCount: number;
  paperSize: PaperSize;
  colorMode: ColorMode;
  copies: number;
  hasPackaging: boolean;
  pricePerPageSnapshot: number;
  packagingPriceSnapshot: number;
  lineTotal: number;
}

export interface IOrderItemRepository {
  createMany(items: CreateOrderItemData[]): Promise<IOrderItem[]>;
  create(data: CreateOrderItemData): Promise<IOrderItem>;
  findByOrderId(orderId: string): Promise<IOrderItem[]>;
  deleteByOrderId(orderId: string): Promise<number>;
}
