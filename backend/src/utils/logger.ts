export const logger = {
  error(message: string, context?: unknown): void {
    if (context === undefined) {
      console.error(message);
      return;
    }

    console.error(message, context);
  },
};