import { API_FIELDS, API_MODES } from "../constants/api.ts";
import { ERROR_MESSAGES } from "../constants/errors.ts";
import type { ApiError, ApiMode, ApiResponse, ApiSuccess, SheetContext, ValidApiRequest } from "../types/api.ts";
import type { DoPostEvent } from "../types/gas.ts";
import { normalizeMode, parseRequestBody, validateRequest, validateToken } from "./request.ts";
import { findRowById, getHeaders, getSheetByName, normalizeCellValue, writeRecord } from "./sheet.ts";

const resolveHeaderIndex = (headers: string[], headerName: string): number => {
  const index = headers.indexOf(headerName);
  if (index === -1)
    throw new Error(ERROR_MESSAGES.ID_HEADER_NOT_FOUND);

  return index;
};

const buildRowValues = (headers: string[], record: Record<string, unknown>) =>
  headers.map((header) => (header in record ? normalizeCellValue(record[header]) : ""));

const isApiError = (value: unknown): value is ApiError =>
  typeof value === "object" && value !== null && "ok" in value;

const resolveRecordId = (record: Record<string, unknown>): string => {
  if (!record[API_FIELDS.ID])
    throw new Error(ERROR_MESSAGES.ID_REQUIRED);

  return String(record[API_FIELDS.ID]);
};

const buildSheetContext = (
  headers: string[],
  mode: ApiMode,
  record: Record<string, unknown>,
  sheet: ReturnType<typeof getSheetByName>,
): SheetContext => {
  const recordId = resolveRecordId(record);
  const hasIdHeader = headers.includes(API_FIELDS.ID);
  if (mode !== API_MODES.INSERT && !hasIdHeader)
    throw new Error(ERROR_MESSAGES.ID_HEADER_NOT_FOUND);

  const existingRowNumber =
    hasIdHeader
      ? findRowById(sheet, resolveHeaderIndex(headers, API_FIELDS.ID) + 1, recordId)
      : null;

  return {
    headers,
    hasIdHeader,
    existingRowNumber,
    recordId,
    rowValues: buildRowValues(headers, record),
  };
};

const saveRecord = (
  request: ValidApiRequest,
  mode: ApiMode,
): ApiSuccess => {
  const { spreadsheetId, table, record } = request;
  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = getSheetByName(spreadsheet, table);
  const headers = getHeaders(sheet);
  const context = buildSheetContext(headers, mode, record, sheet);
  const result = writeRecord(sheet, mode, context.existingRowNumber, context.rowValues);

  return {
    ok: true,
    action: result.action,
    spreadsheetId,
    table,
    id: context.recordId,
    rowNumber: result.rowNumber,
  };
};

export const handlePost = (event: DoPostEvent): ApiResponse => {
  const body = parseRequestBody(event);
  const authError = validateToken(body.token);
  if (authError)
    return authError;

  const validatedRequest = validateRequest(body);
  if (isApiError(validatedRequest))
    return validatedRequest;

  const mode = normalizeMode(body.mode);
  return saveRecord(validatedRequest, mode);
};
