export interface UploadFileInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  /** مجلد داخل الـ bucket، مثل: "orders/123/items" */
  folder?: string;
}

export interface UploadFileResult {
  /** مفتاح الملف داخل الـ bucket (يُحفظ في DB) */
  storageKey: string;
  /** رابط عام للتحميل */
  fileUrl: string;
  /** حجم الملف بالبايت */
  sizeBytes: number;
}

export interface IFileStorage {
  /**
   * يرفع ملفاً ويعيد معلوماته.
   * يرمي خطأً إذا فشل الرفع.
   */
  upload(input: UploadFileInput): Promise<UploadFileResult>;

  /**
   * يحذف ملفاً بواسطة storageKey.
   * يعيد true إذا حُذف، false إذا لم يوجد.
   */
  delete(storageKey: string): Promise<boolean>;

  /**
   * يبني رابطاً عاماً لملف (إن كان الـ bucket عاماً).
   */
  getPublicUrl(storageKey: string): string;
}
