import type { ApiError, ApiResponse } from "../types/api.ts";
import type { TextOutput } from "../types/gas.ts";

export const errorResponse = (message: string): ApiError => ({
  ok: false,
  error: message,
});

export const jsonResponse = (payload: ApiResponse): TextOutput =>
  ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
