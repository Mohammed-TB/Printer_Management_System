import { IFileStorage } from "../infrastructure/storage/IFileStorage";
import { PdfService } from "./PdfService";
import { BadRequestError } from "../utils/errors";

export interface UploadedFileResult {
  originalFileName: string;
  storageKey: string;
  fileUrl: string;
  fileSizeBytes: number;
  pageCount: number;
}

export class FileStorageService {
  constructor(
    private readonly fileStorage: IFileStorage,
    private readonly pdfService: PdfService,
  ) {}

  /**
   * يرفع ملف PDF:
   * 1. يتحقق من أنه PDF صالح (بامتداد .pdf)
   * 2. يعدّ صفحاته
   * 3. يرفعه إلى R2
   * 4. يعيد المعلومات جاهزة لـ OrderItem
   */
  async uploadPdf(
    buffer: Buffer,
    originalFileName: string,
    folder: string,
  ): Promise<UploadedFileResult> {
    if (!originalFileName.toLowerCase().endsWith(".pdf")) {
      throw new BadRequestError("Only PDF files are allowed");
    }

    if (buffer.length === 0) {
      throw new BadRequestError("Uploaded file is empty");
    }

    const pageCount = await this.pdfService.countPages(buffer);

    const upload = await this.fileStorage.upload({
      buffer,
      originalName: originalFileName,
      mimeType: "application/pdf",
      folder,
    });

    return {
      originalFileName,
      storageKey: upload.storageKey,
      fileUrl: upload.fileUrl,
      fileSizeBytes: upload.sizeBytes,
      pageCount,
    };
  }

  /**
   * يحذف ملفاً من التخزين. يُستخدم عند إلغاء طلب أو حذف بند.
   */
  async deleteFile(storageKey: string): Promise<boolean> {
    return this.fileStorage.delete(storageKey);
  }
}
