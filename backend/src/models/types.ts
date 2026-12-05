export type UserRole = "customer" | "admin" | "employee";

export type PaperSize = "A4" | "A3";
export type ColorMode = "color" | "bw";

export type OrderStatus =
  | "pending"
  | "progress"
  | "ready"
  | "delivered"
  | "cancelled";
export type PaymentStatus = "unpaid" | "partial" | "paid";
export type DeliveryMethod = "pickup" | "delivery";
export type PaymentMethod = "cash" | "bank_transfer" | "card";
