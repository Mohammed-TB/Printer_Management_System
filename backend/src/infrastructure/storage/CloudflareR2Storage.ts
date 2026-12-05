import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { extname } from "path";
import { env } from "../../config/env";
import {
  IFileStorage,
  UploadFileInput,
  UploadFileResult,
} from "./IFileStorage";

export class CloudflareR2Storage implements IFileStorage {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor() {
    this.client = new S3Client({
      region: "auto",
      endpoint: `https://${env.r2.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.r2.accessKeyId,
        secretAccessKey: env.r2.secretAccessKey,
      },
    });
    this.bucket = env.r2.bucketName;
    this.publicUrl = env.r2.publicUrl.replace(/\/$/, "");
  }

  async upload(input: UploadFileInput): Promise<UploadFileResult> {
    const folder = (input.folder ?? "misc").replace(/^\/|\/$/g, "");
    const ext = extname(input.originalName).toLowerCase();
    const storageKey = `${folder}/${randomUUID()}${ext}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Body: input.buffer,
        ContentType: input.mimeType,
        // R2 لا يدعم ACL، والوصول يُضبط عبر bucket policy
      }),
    );

    return {
      storageKey,
      fileUrl: this.getPublicUrl(storageKey),
      sizeBytes: input.buffer.length,
    };
  }

  async delete(storageKey: string): Promise<boolean> {
    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: storageKey,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }

  getPublicUrl(storageKey: string): string {
    return `${this.publicUrl}/${storageKey}`;
  }
}
