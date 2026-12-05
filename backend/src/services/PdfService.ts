import { PDFDocument } from "pdf-lib";
import { BadRequestError } from "../utils/errors";

export class PdfService {
  /**
   * يعدّ صفحات ملف PDF من buffer.
   * يرمي BadRequestError إذا كان الملف تالفاً أو ليس PDF صالحاً.
   */
  async countPages(buffer: Buffer): Promise<number> {
    try {
      const pdf = await PDFDocument.load(buffer, {
        // تجاهل الأخطاء البسيطة في البنية (ملفات مولّدة بأدوات قديمة)
        ignoreEncryption: false,
      });
      const count = pdf.getPageCount();
      if (count < 1) {
        throw new BadRequestError("PDF has no pages");
      }
      return count;
    } catch (err) {
      if (err instanceof BadRequestError) throw err;
      throw new BadRequestError(
        "Invalid or corrupted PDF file. Please upload a valid PDF.",
      );
    }
  }
}
