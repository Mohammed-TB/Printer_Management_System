import dotenv from "dotenv";

dotenv.config();

export const env = {
  greenApi: {
    baseUrl: process.env.GREEN_API_URL ?? "",
    instanceId: process.env.GREEN_API_INSTANCE_ID ?? "",
    token: process.env.GREEN_API_TOKEN ?? "",
  },
  r2: {
    accountId: process.env.R2_ACCOUNT_ID ?? "",
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
    bucketName: process.env.R2_BUCKET_NAME ?? "",
    publicUrl: process.env.R2_PUBLIC_URL ?? "",
  },
};