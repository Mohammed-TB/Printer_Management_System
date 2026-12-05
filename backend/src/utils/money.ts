/**
 * يقرّب مبلغاً مالياً إلى منزلتين عشريتين.
 * يستخدم Number.EPSILON لتصحيح أخطاء floating point الشائعة
 * (مثل 0.1 + 0.2 = 0.30000000000000004).
 */
export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * يتحقق أن المبلغ صالح (ليس NaN، ليس Infinity، غير سالب).
 */
export function isValidMoney(amount: number): boolean {
  return Number.isFinite(amount) && amount >= 0;
}
