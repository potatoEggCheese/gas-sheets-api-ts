# Google Sheets Write API

A Google Apps Script-based API for writing JSON data into Google Sheets through a Web App endpoint.

It accepts `spreadsheetId`, a target sheet name, and a `record` object, then reads the first row of the sheet as headers and performs `insert`, `update`, or `upsert`.

## Features

- Specify the target spreadsheet with `spreadsheetId`
- Specify the target sheet with `table`
- Use the first row of the sheet as the schema
- Support `insert`, `update`, and `upsert`
- Use `id` as the update key

## Quick Start

1. Set `API_TOKEN` in Apps Script Script Properties
2. Copy `.clasp.json.example` to `.clasp.json` and set `scriptId`
3. Build the project and run `clasp push`
4. Deploy it as a Web App from the Apps Script editor

```bash
deno task check
deno task build
clasp push
```

## Web App Deploy

To use this as a web API, deploy it as a `Web App` from the Apps Script editor and use the generated Web App URL.

The `library/d/...` URL is for Apps Script libraries and should not be used with `curl`.

The URL should look like this:

```text
https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

## Request

### Body

```json
{
  "token": "YOUR_SECRET_TOKEN",
  "spreadsheetId": "YOUR_SPREADSHEET_ID",
  "table": "events",
  "mode": "upsert",
  "record": {
    "id": "evt_20260503_190000_001",
    "date": "2026-05-03",
    "time": "19:00",
    "category": "test",
    "event": "GAS API check"
  }
}
```

### Required fields

- `token`
- `spreadsheetId`
- `table`
- `record`

`record` keys are interpreted against the first-row headers of the target sheet.

### Modes

- `insert`: always append a new row
- `update`: update only an existing row matching `id`
- `upsert`: update if `id` exists, otherwise insert

## Example

```bash
curl -L "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec" \
  -H "Content-Type: application/json" \
  --data-raw '{
    "token": "YOUR_SECRET_TOKEN",
    "spreadsheetId": "YOUR_SPREADSHEET_ID",
    "table": "events",
    "mode": "upsert",
    "record": {
      "id": "evt_test_001",
      "date": "2026-05-04",
      "time": "16:30",
      "category": "test",
      "event": "GAS API check"
    }
  }'
```

Use `-L` with `curl`. Avoid `--post301 --post302 --post303`, because they can force `POST` on Google's redirect target and cause `405` errors.

## Response Example

### inserted

```json
{
  "ok": true,
  "action": "inserted",
  "spreadsheetId": "YOUR_SPREADSHEET_ID",
  "table": "events",
  "id": "evt_test_001",
  "rowNumber": 2
}
```

### updated

```json
{
  "ok": true,
  "action": "updated",
  "spreadsheetId": "YOUR_SPREADSHEET_ID",
  "table": "events",
  "id": "evt_test_001",
  "rowNumber": 2
}
```

## Sheet Requirements

- The first row must contain headers
- `update` and `upsert` require an `id` header
- `record` keys are mapped by header name
- Missing values are written as empty strings
- Keys not present in the header are ignored

## Local Development

Locally, use `Deno` for type checking and bundling, and `clasp` to push files to Apps Script.

```bash
deno --version
clasp --version
```

`.clasp.json.example`

```json
{
  "scriptId": "YOUR_SCRIPT_ID",
  "rootDir": "dist"
}
```

## Development

```bash
deno task check
deno task build
```

Push changes to Apps Script:

```bash
clasp push
```

After updating the code, update the deployed Web App from the Apps Script editor.

Depending on the situation, `clasp deploy` may surface deployment information that is closer to library usage. The safest way to confirm the Web App URL is from the Apps Script editor UI.

## Contributing

Issues and improvement suggestions are welcome. If you change the code, please run at least `deno task check` before sharing it.

See [CONTRIBUTING.md](/Users/apple/Documents/practice/GAS/gas-sheets-api-ts/CONTRIBUTING.md) for more details.

## License

[MIT](/Users/apple/Documents/practice/GAS/gas-sheets-api-ts/LICENSE)
