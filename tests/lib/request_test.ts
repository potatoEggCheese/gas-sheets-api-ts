import { API_MODES } from "../../src/constants/api.ts";
import { ERROR_MESSAGES } from "../../src/constants/errors.ts";
import { normalizeMode, parseRequestBody, validateRequest, validateToken } from "../../src/lib/request.ts";
import { assertEquals, assertThrows } from "../helpers/assert.ts";
import { setScriptToken } from "../helpers/gas.ts";

Deno.test("parseRequestBody parses valid JSON", () => {
  const body = parseRequestBody({
    postData: {
      contents: JSON.stringify({ spreadsheetId: "sheet-id", table: "events" }),
    },
  });

  assertEquals(body, { spreadsheetId: "sheet-id", table: "events" }, "body should parse");
});

Deno.test("parseRequestBody rejects missing body", () => {
  assertThrows(
    () => parseRequestBody({}),
    ERROR_MESSAGES.REQUEST_BODY_REQUIRED,
  );
});

Deno.test("parseRequestBody rejects invalid JSON", () => {
  assertThrows(
    () => parseRequestBody({ postData: { contents: "{" } }),
    ERROR_MESSAGES.INVALID_JSON,
  );
});

Deno.test("validateToken returns null when token matches", () => {
  setScriptToken("secret");
  if (validateToken("secret") !== null)
    throw new Error("token should be accepted");
});

Deno.test("validateToken returns unauthorized when token is wrong", () => {
  setScriptToken("secret");
  assertEquals(
    validateToken("wrong"),
    { ok: false, error: ERROR_MESSAGES.UNAUTHORIZED },
    "wrong token should be rejected",
  );
});

Deno.test("normalizeMode defaults to upsert", () => {
  assertEquals(normalizeMode(undefined), API_MODES.UPSERT, "default mode should be upsert");
});

Deno.test("normalizeMode rejects unknown modes", () => {
  assertThrows(
    () => normalizeMode("replace"),
    ERROR_MESSAGES.INVALID_MODE,
  );
});

Deno.test("validateRequest requires spreadsheetId", () => {
  assertEquals(
    validateRequest({ table: "events", record: {} }),
    { ok: false, error: ERROR_MESSAGES.SPREADSHEET_ID_REQUIRED },
    "spreadsheetId should be required",
  );
});

Deno.test("validateRequest requires table", () => {
  assertEquals(
    validateRequest({ spreadsheetId: "sheet-id", record: {} }),
    { ok: false, error: ERROR_MESSAGES.TABLE_REQUIRED },
    "table should be required",
  );
});

Deno.test("validateRequest requires object record", () => {
  assertEquals(
    validateRequest({
      spreadsheetId: "sheet-id",
      table: "events",
      record: [] as unknown as Record<string, unknown>,
    }),
    { ok: false, error: ERROR_MESSAGES.RECORD_REQUIRED },
    "record should be an object",
  );
});

Deno.test("validateRequest returns validated request", () => {
  const record = { id: "evt_001" };
  assertEquals(
    validateRequest({ spreadsheetId: "sheet-id", table: "events", record }),
    { spreadsheetId: "sheet-id", table: "events", record },
    "request should pass validation",
  );
});
