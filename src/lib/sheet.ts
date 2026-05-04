import { API_MODES } from "../constants/api.ts";
import { ERROR_MESSAGES } from "../constants/errors.ts";
import type { ApiMode, CellValue, SheetWriteResult } from "../types/api.ts";
import type { Sheet, Spreadsheet } from "../types/gas.ts";

export const getHeaders = (sheet: Sheet): string[] => {
  const lastColumn = sheet.getLastColumn();
  if (lastColumn === 0)
    throw new Error(ERROR_MESSAGES.HEADER_ROW_EMPTY);

  return sheet.getRange(1, 1, 1, lastColumn).getValues()[0].map(String);
};

export const normalizeCellValue = (value: unknown): CellValue => {
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    value instanceof Date
  )
    return value;

  if (value == null)
    return "";

  return JSON.stringify(value);
};

export const findRowById = (
  sheet: Sheet,
  idColumnNumber: number,
  id: string,
): number | null => {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2)
    return null;

  const values = sheet.getRange(2, idColumnNumber, lastRow - 1, 1).getValues();
  for (let index = 0; index < values.length; index += 1) {
    if (String(values[index][0]) === id)
      return index + 2;
  }

  return null;
};

export const getSheetByName = (spreadsheet: Spreadsheet, table: string): Sheet => {
  const sheet = spreadsheet.getSheetByName(table);
  if (!sheet)
    throw new Error(ERROR_MESSAGES.SHEET_NOT_FOUND);

  return sheet;
};

const appendRow = (sheet: Sheet, rowValues: CellValue[]): SheetWriteResult => {
  sheet.appendRow(rowValues);
  return {
    action: "inserted",
    rowNumber: sheet.getLastRow(),
  };
};

const updateRow = (
  sheet: Sheet,
  rowNumber: number,
  rowValues: CellValue[],
): SheetWriteResult => {
  sheet.getRange(rowNumber, 1, 1, rowValues.length).setValues([rowValues]);
  return {
    action: "updated",
    rowNumber,
  };
};

export const writeRecord = (
  sheet: Sheet,
  mode: ApiMode,
  existingRowNumber: number | null,
  rowValues: CellValue[],
): SheetWriteResult => {
  if (mode === API_MODES.INSERT)
    return appendRow(sheet, rowValues);

  if (mode === API_MODES.UPDATE) {
    if (!existingRowNumber)
      throw new Error(ERROR_MESSAGES.ID_NOT_FOUND_FOR_UPDATE);

    return updateRow(sheet, existingRowNumber, rowValues);
  }

  if (existingRowNumber)
    return updateRow(sheet, existingRowNumber, rowValues);

  return appendRow(sheet, rowValues);
};
