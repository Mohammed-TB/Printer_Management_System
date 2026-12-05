import multer from "multer";
import { env } from "../config/env";
import { BadRequestError } from "../utils/errors";
import { Request } from "express";

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: env.maxFileSizeMB * 1024 * 1024,
    files: 20, // حد أقصى 20 ملفاً في الطلب الواحد
  },
  fileFilter: (_req: Request, file, cb) => {
    if (!file.originalname.toLowerCase().endsWith(".pdf")) {
      return cb(new BadRequestError("Only PDF files are allowed"));
    }
    if (file.mimetype !== "application/pdf") {
      return cb(new BadRequestError("Invalid file type. Only PDF is allowed."));
    }
    cb(null, true);
  },
});

/**
 * لرفع ملفات متعددة في حقل "files".
 * الحد الأقصى: 20 ملفاً، كل ملف حتى env.maxFileSizeMB.
 */
export const uploadOrderFiles = upload.array("files", 20);
