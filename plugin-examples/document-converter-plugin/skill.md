# Skill: Document Converter Plugin

**Name:** DocumentConverterPlugin  
**Version:** 1.0.0  
**npm package:** document-converter-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/document-converter-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/document-converter-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** DocumentConverterPlugin

---

## Description

Convert Word, Excel, PowerPoint, PDF, OpenDocument, CSV, HTML and XML files to Markdown, text or JSON. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Prepare a document for an AI step.
- Turn a Word file into Markdown.
- Read the rows of a CSV or Excel file.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `toMarkdown` (default) | Convert to Markdown |
| `toText` | Convert to text |
| `toJson` | Convert to JSON |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `file` | text | `toMarkdown` (required), `toText` (required), `toJson` (required) | File to convert. Base64 data URL or http(s) URL. |
| `fileType` | select | `toMarkdown`, `toText`, `toJson` | Type of file. Auto detects it from the content and name. One of `auto`, `docx`, `xlsx`, `pptx`, `odt`, `ods`, `odp`, `pdf`, `csv`, `html`, `xml`, `json`, `txt`. Default: `auto`. |
| `maxLength` | text | `toMarkdown`, `toText` | Maximum number of characters to return. |
| `headerRow` | select | `toJson` | Whether the first row has the column names. `true` or `false`. Default: `true`. |
| `sheet` | text | `toJson` | Name of the Excel sheet. Empty reads the first one. |

## Output shape

`data` is `{ content, fileType, fileName }`. For `toJson`, `content` is a list of rows (CSV, Excel) or an object (XML, JSON).

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.documentConverterStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.documentConverterStep.output.data}}` — the full result
- `{{this.state.steps.documentConverterStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "DocumentConverterPlugin",
  "name": "documentConverterStep",
  "setting": {
    "action": "toMarkdown",
    "file": "{{this.state.steps.previous.output.data.file}}"
  }
}
```

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Old binary formats (`.doc`, `.xls`, `.ppt`) are not supported.
- Scanned PDFs have no text. Use the Tesseract OCR plugin on images of the pages.
