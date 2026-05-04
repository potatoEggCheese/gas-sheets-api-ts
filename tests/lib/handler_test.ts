import { API_MODES } from "../../src/constants/api.ts";
import { ERROR_MESSAGES } from "../../src/constants/errors.ts";
import { handlePost } from "../../src/lib/handler.ts";
import { assertEquals, assertThrows } from "../helpers/assert.ts";
import { createEnvironment, type Grid } from "../helpers/gas.ts";

const runRequest = (
  body: Record<string, unknown>,
  sheetMap: Record<string, Grid>,
  scriptToken = "secret-token",
) => {
  createEnvironment(sheetMap, scriptToken);
  return handlePost({
    postData: {
      contents: JSON.stringify(body),
    },
  });
};

Deno.test("handlePost inserts a new row", () => {
  const response = runRequest(
    {
      token: "secret-token",
      spreadsheetId: "sheet-id",
      table: "events",
      mode: API_MODES.INSERT,
      record: {
        id: "evt_001",
        date: "2026-05-04",
        event: "test insert",
      },
    },
    {
      events: [["id", "date", "event"]],
    },
  );

  assertEquals(response, {
    ok: true,
    action: "inserted",
    spreadsheetId: "sheet-id",
    table: "events",
    id: "evt_001",
    rowNumber: 2,
  }, "insert response should match");
});

Deno.test("handlePost updates an existing row on upsert", () => {
  const sheets = createEnvironment({
    events: [
      ["id", "date", "event"],
      ["evt_001", "2026-05-03", "before"],
    ],
  });

  const response = handlePost({
    postData: {
      contents: JSON.stringify({
        token: "secret-token",
        spreadsheetId: "sheet-id",
        table: "events",
        mode: API_MODES.UPSERT,
        record: {
          id: "evt_001",
          date: "2026-05-04",
          event: "after",
        },
      }),
    },
  });

  assertEquals(response, {
    ok: true,
    action: "updated",
    spreadsheetId: "sheet-id",
    table: "events",
    id: "evt_001",
    rowNumber: 2,
  }, "upsert response should report update");
  assertEquals(sheets.events.rows[1], ["evt_001", "2026-05-04", "after"], "row should be updated");
});

Deno.test("handlePost rejects unauthorized requests", () => {
  const response = runRequest(
    {
      token: "wrong-token",
      spreadsheetId: "sheet-id",
      table: "events",
      mode: API_MODES.UPSERT,
      record: { id: "evt_001" },
    },
    {
      events: [["id"]],
    },
  );

  assertEquals(response, {
    ok: false,
    error: ERROR_MESSAGES.UNAUTHORIZED,
  }, "unauthorized response should match");
});

Deno.test("handlePost throws when update target sheet has no id header", () => {
  assertThrows(
    () =>
      runRequest(
        {
          token: "secret-token",
          spreadsheetId: "sheet-id",
          table: "events",
          mode: API_MODES.UPDATE,
          record: { id: "evt_001", date: "2026-05-04" },
        },
        {
          events: [["date", "event"]],
        },
      ),
    ERROR_MESSAGES.ID_HEADER_NOT_FOUND,
  );
});

Deno.test("handlePost throws when insert record has no id", () => {
  assertThrows(
    () =>
      runRequest(
        {
          token: "secret-token",
          spreadsheetId: "sheet-id",
          table: "events",
          mode: API_MODES.INSERT,
          record: { date: "2026-05-04" },
        },
        {
          events: [["id", "date"]],
        },
      ),
    ERROR_MESSAGES.ID_REQUIRED,
  );
});
