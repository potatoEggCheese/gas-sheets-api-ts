import { API_MODES } from "../constants/api.ts";
import { ERROR_MESSAGES } from "../constants/errors.ts";
import type { ApiError, ApiMode, ApiRequest, ValidApiRequest } from "../types/api.ts";
import type { DoPostEvent } from "../types/gas.ts";

export const parseRequestBody = (event: DoPostEvent): ApiRequest => {
  const contents = event.postData?.contents;
  if (!contents)
    throw new Error(ERROR_MESSAGES.REQUEST_BODY_REQUIRED);

  try {
    return JSON.parse(contents) as ApiRequest;
  } catch {
    throw new Error(ERROR_MESSAGES.INVALID_JSON);
  }
};

export const validateToken = (token?: string): ApiError | null => {
  const apiToken = PropertiesService.getScriptProperties().getProperty("API_TOKEN");
  if (!apiToken || token !== apiToken)
    return {
      ok: false,
      error: ERROR_MESSAGES.UNAUTHORIZED,
    };

  return null;
};

export const normalizeMode = (mode?: string): ApiMode => {
  const normalized = mode ?? API_MODES.UPSERT;
  if (
    normalized !== API_MODES.INSERT &&
    normalized !== API_MODES.UPDATE &&
    normalized !== API_MODES.UPSERT
  )
    throw new Error(ERROR_MESSAGES.INVALID_MODE);

  return normalized;
};

export const validateRequest = (body: ApiRequest): ApiError | ValidApiRequest => {
  const { spreadsheetId, table, record } = body;

  if (!spreadsheetId)
    return { ok: false, error: ERROR_MESSAGES.SPREADSHEET_ID_REQUIRED };

  if (!table)
    return { ok: false, error: ERROR_MESSAGES.TABLE_REQUIRED };

  if (!record || typeof record !== "object" || Array.isArray(record))
    return { ok: false, error: ERROR_MESSAGES.RECORD_REQUIRED };

  return {
    spreadsheetId,
    table,
    record: record as Record<string, unknown>,
  };
};
