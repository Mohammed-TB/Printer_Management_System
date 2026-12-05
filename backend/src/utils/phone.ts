/**
 * يزيل كل الرموز غير الرقمية من رقم الهاتف.
 * يستخدم في Green API (يتوقع أرقاماً فقط) وفي التحقق المسبق.
 */
export function stripPhoneDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

/**
 * يتحقق أن الرقم (بعد إزالة الرموز) له طول معقول.
 * الحد الأدنى 10 أرقام (يشمل رمز الدولة).
 * هذا تحقق سطحي — التحقق الحقيقي يتم في PhoneValidationService.
 */
export function hasPlausibleLength(raw: string): boolean {
  const digits = stripPhoneDigits(raw);
  return digits.length >= 10 && digits.length <= 15;
}
