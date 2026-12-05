export type {
  IFileStorage,
  UploadFileInput,
  UploadFileResult,
} from "./storage/IFileStorage";
export { CloudflareR2Storage } from "./storage/CloudflareR2Storage";

export type {
  INotificationService,
  SendWhatsAppInput,
  SendWhatsAppResult,
} from "./notifications/INotificationService";
export { GreenApiWhatsAppService } from "./notifications/GreenApiWhatsAppService";
