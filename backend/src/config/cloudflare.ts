import { S3Client } from "@aws-sdk/client-s3";
import { env } from "./env";

/**
 * S3Client مُهيأ لـ Cloudflare R2.
 * يُنشأ مرة واحدة ويُعاد استخدامه (connection pooling).
 */
export const r2Client = new S3Client({
  region: "auto", // R2 يستخدم "auto" بدل منطقة محددة
  endpoint: `https://${env.r2.accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: env.r2.accessKeyId,
    secretAccessKey: env.r2.secretAccessKey,
  },
});

/**
 * إعدادات إضافية لـ R2 (غير مرتبطة بالعميل).
 */
export const r2Config = {
  bucketName: env.r2.bucketName,
  /** رابط عام بدون / في النهاية */
  publicUrl: env.r2.publicUrl.replace(/\/$/, ""),
} as const;
