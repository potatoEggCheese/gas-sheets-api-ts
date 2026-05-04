export type ApiMode = "insert" | "update" | "upsert";

export type ApiRequest = {
  token?: string;
  spreadsheetId?: string;
  table?: string;
  mode?: ApiMode | string;
  record?: Record<string, unknown>;
};

export type ValidApiRequest = {
  spreadsheetId: string;
  table: string;
  record: Record<string, unknown>;
};

export type SheetContext = {
  headers: string[];
  hasIdHeader: boolean;
  existingRowNumber: number | null;
  recordId: string;
  rowValues: CellValue[];
};

export type ApiSuccess = {
  ok: true;
  action: "inserted" | "updated";
  spreadsheetId: string;
  table: string;
  id: string;
  rowNumber: number;
};

export type ApiError = {
  ok: false;
  error: string;
};

export type ApiResponse = ApiSuccess | ApiError;

export type SheetWriteResult = {
  action: "inserted" | "updated";
  rowNumber: number;
};

export type CellValue = string | number | boolean | Date;
