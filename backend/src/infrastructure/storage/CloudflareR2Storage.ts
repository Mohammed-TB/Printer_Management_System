import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { extname } from "path";
import { r2Client, r2Config } from "../../config/cloudflare";
import {
  IFileStorage,
  UploadFileInput,
  UploadFileResult,
} from "./IFileStorage";

export class CloudflareR2Storage implements IFileStorage {
  private readonly client = r2Client;
  private readonly bucket = r2Config.bucketName;
  private readonly publicUrl = r2Config.publicUrl;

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
