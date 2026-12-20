export type CommandResult<T> =
  | { success: true; data: T; error?: undefined }
  | { success: false; data?: undefined; error: string };
