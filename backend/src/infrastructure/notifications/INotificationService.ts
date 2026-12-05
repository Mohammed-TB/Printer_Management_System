export interface SendWhatsAppInput {
  /** رقم الهاتف بصيغة دولية، مثل: 967771234567 */
  phone: string;
  message: string;
}

export interface SendWhatsAppResult {
  success: boolean;
  /** معرّف الرسالة من Green API (إن نجح) */
  messageId?: string;
  /** رسالة الخطأ (إن فشل) */
  error?: string;
}

export interface INotificationService {
  /**
   * يرسل رسالة واتساب. لا يرمي خطأً — يعيد نتيجة موحّدة.
   * هذا يمنع فشل الإشعار من كسر عملية تغيير الحالة.
   */
  sendWhatsApp(input: SendWhatsAppInput): Promise<SendWhatsAppResult>;
}
