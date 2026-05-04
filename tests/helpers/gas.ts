import type { Sheet, Spreadsheet } from "../../src/types/gas.ts";

export type Grid = Array<Array<string | number | boolean | Date>>;

export type TestRange = {
  getValues(): unknown[][];
  setValues(values: unknown[][]): void;
};

export type TestSheet = Sheet & {
  rows: Grid;
};

export const createRange = (
  values: unknown[][],
  onSet?: (nextValues: unknown[][]) => void,
): TestRange => ({
  getValues: () => values,
  setValues: (nextValues: unknown[][]) => onSet?.(nextValues),
});

export const createSheet = (overrides: Partial<Sheet>): Sheet => ({
  getLastColumn: () => 0,
  getLastRow: () => 0,
  getRange: () => createRange([]),
  appendRow: () => undefined,
  ...overrides,
});

export const createSpreadsheet = (overrides: Partial<Spreadsheet>): Spreadsheet => ({
  getSheetByName: () => null,
  ...overrides,
});

export const createGridSheet = (initialRows: Grid): TestSheet => {
  const rows: Grid = initialRows.map((row) => [...row]);

  return {
    rows,
    getLastColumn: () => rows[0]?.length ?? 0,
    getLastRow: () => rows.length,
    getRange: (row: number, column: number, numRows: number, numColumns: number) => ({
      getValues: () =>
        Array.from({ length: numRows }, (_, rowIndex) =>
          Array.from({ length: numColumns }, (_, columnIndex) =>
            rows[row - 1 + rowIndex]?.[column - 1 + columnIndex] ?? ""
          )
        ),
      setValues: (nextValues: unknown[][]) => {
        nextValues.forEach((nextRow, rowIndex) => {
          const targetRowIndex = row - 1 + rowIndex;
          if (!rows[targetRowIndex]) rows[targetRowIndex] = [];

          nextRow.forEach((cell, columnIndex) => {
            rows[targetRowIndex][column - 1 + columnIndex] = cell as
              | string
              | number
              | boolean
              | Date;
          });
        });
      },
    }),
    appendRow: (values: Array<string | number | boolean | Date>) => {
      rows.push([...values]);
    },
  };
};

export const setScriptToken = (token: string | null) => {
  Object.defineProperty(globalThis, "PropertiesService", {
    configurable: true,
    value: {
      getScriptProperties: () => ({
        getProperty: () => token,
      }),
    },
  });
};

export const createEnvironment = (
  sheetMap: Record<string, Grid>,
  scriptToken = "secret-token",
) => {
  const sheets = Object.fromEntries(
    Object.entries(sheetMap).map(([name, rows]) => [name, createGridSheet(rows)]),
  ) as Record<string, TestSheet>;

  setScriptToken(scriptToken);

  Object.defineProperty(globalThis, "SpreadsheetApp", {
    configurable: true,
    value: {
      openById: () => ({
        getSheetByName: (name: string) => sheets[name] ?? null,
      }),
    },
  });

  return sheets;
};
