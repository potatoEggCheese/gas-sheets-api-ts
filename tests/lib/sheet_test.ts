import { API_MODES } from "../../src/constants/api.ts";
import { ERROR_MESSAGES } from "../../src/constants/errors.ts";
import { findRowById, getHeaders, getSheetByName, normalizeCellValue, writeRecord } from "../../src/lib/sheet.ts";
import { assertEquals, assertThrows } from "../helpers/assert.ts";
import { createRange, createSheet, createSpreadsheet } from "../helpers/gas.ts";

Deno.test("normalizeCellValue keeps primitive values", () => {
  assertEquals(normalizeCellValue("text"), "text", "string should stay string");
  assertEquals(normalizeCellValue(1), 1, "number should stay number");
  assertEquals(normalizeCellValue(true), true, "boolean should stay boolean");
});

Deno.test("normalizeCellValue converts nullish and objects", () => {
  assertEquals(normalizeCellValue(null), "", "null should become empty string");
  assertEquals(normalizeCellValue({ ok: true }), JSON.stringify({ ok: true }), "object should stringify");
});

Deno.test("getHeaders reads first row", () => {
  const sheet = createSheet({
    getLastColumn: () => 3,
    getRange: () => createRange([["id", "date", "event"]]),
  });

  assertEquals(getHeaders(sheet), ["id", "date", "event"], "headers should be read");
});

Deno.test("getHeaders rejects empty header rows", () => {
  const sheet = createSheet({
    getLastColumn: () => 0,
    getRange: () => createRange([]),
  });

  assertThrows(() => getHeaders(sheet), ERROR_MESSAGES.HEADER_ROW_EMPTY);
});

Deno.test("findRowById returns matching row number", () => {
  const sheet = createSheet({
    getLastRow: () => 4,
    getRange: () => createRange([["evt_001"], ["evt_002"], ["evt_003"]]),
  });

  assertEquals(findRowById(sheet, 1, "evt_002"), 3, "should return sheet row number");
});

Deno.test("getSheetByName rejects missing sheet", () => {
  const spreadsheet = createSpreadsheet({
    getSheetByName: () => null,
  });

  assertThrows(() => getSheetByName(spreadsheet, "events"), ERROR_MESSAGES.SHEET_NOT_FOUND);
});

Deno.test("writeRecord appends on insert", () => {
  let appended: unknown[] | null = null;
  const sheet = createSheet({
    appendRow: (values: unknown[]) => {
      appended = values;
    },
    getLastRow: () => 5,
    getRange: () => createRange([]),
  });

  const result = writeRecord(sheet, API_MODES.INSERT, null, ["evt_001", "test"]);
  assertEquals(appended, ["evt_001", "test"], "row should be appended");
  assertEquals(result, { action: "inserted", rowNumber: 5 }, "insert result should include new row");
});

Deno.test("writeRecord rejects update without existing row", () => {
  const sheet = createSheet({
    appendRow: () => undefined,
    getLastRow: () => 1,
    getRange: () => createRange([]),
  });

  assertThrows(
    () => writeRecord(sheet, API_MODES.UPDATE, null, ["evt_001"]),
    ERROR_MESSAGES.ID_NOT_FOUND_FOR_UPDATE,
  );
});

Deno.test("writeRecord updates existing row on upsert", () => {
  let updated: unknown[][] | null = null;
  const sheet = createSheet({
    appendRow: () => undefined,
    getLastRow: () => 4,
    getRange: () => createRange([], (nextValues) => {
      updated = nextValues;
    }),
  });

  const result = writeRecord(sheet, API_MODES.UPSERT, 3, ["evt_001", "updated"]);
  assertEquals(updated, [["evt_001", "updated"]], "existing row should be updated");
  assertEquals(result, { action: "updated", rowNumber: 3 }, "upsert should report update");
});
