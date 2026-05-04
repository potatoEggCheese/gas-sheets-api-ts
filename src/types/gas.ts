export type TextOutput = {
  setMimeType(mimeType: string): TextOutput;
};

export type ScriptProperties = {
  getProperty(key: string): string | null;
};

export type ScriptPropertiesService = {
  getScriptProperties(): ScriptProperties;
};

export type Range = {
  getValues(): unknown[][];
  setValues(values: unknown[][]): void;
};

export type Sheet = {
  getLastColumn(): number;
  getRange(row: number, column: number, numRows: number, numColumns: number): Range;
  getLastRow(): number;
  appendRow(values: Array<string | number | boolean | Date>): void;
};

export type Spreadsheet = {
  getSheetByName(name: string): Sheet | null;
};

export type SpreadsheetService = {
  openById(id: string): Spreadsheet;
};

export type ContentServiceType = {
  MimeType: {
    JSON: string;
  };
  createTextOutput(text: string): TextOutput;
};

export type DoPostEvent = {
  postData?: {
    contents?: string;
  };
};

declare global {
  const SpreadsheetApp: SpreadsheetService;
  const PropertiesService: ScriptPropertiesService;
  const ContentService: ContentServiceType;
  var doPost: (event: DoPostEvent) => TextOutput;
}

export {};
