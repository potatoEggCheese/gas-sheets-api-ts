import { ERROR_MESSAGES } from "./constants/errors.ts";
import { handlePost } from "./lib/handler.ts";
import { jsonResponse } from "./lib/response.ts";
import type { DoPostEvent, TextOutput } from "./types/gas.ts";

function doPost(event: DoPostEvent): TextOutput {
  try {
    return jsonResponse(handlePost(event));
  } catch (error) {
    const message = error instanceof Error ? error.message : ERROR_MESSAGES.INTERNAL_ERROR;
    return jsonResponse({ ok: false, error: message });
  }
}

Object.assign(globalThis, { doPost });
