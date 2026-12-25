# Document Converter Plugin

Convert Word, Excel, PowerPoint, PDF, OpenDocument, CSV, HTML and XML files to Markdown, text or JSON. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community nodes [@mazix/n8n-nodes-converter-documents](https://www.npmjs.com/package/@mazix/n8n-nodes-converter-documents) (#54), [n8n-nodes-docx-to-md](https://www.npmjs.com/package/n8n-nodes-docx-to-md) (#61). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
DocumentConverterPlugin
```

- npm package: `document-converter-plugin-flow-requests`
- CDN (browser): https://unpkg.com/document-converter-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/document-converter-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `DocumentConverterPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `toMarkdown` (default) | Convert to Markdown |
| `toText` | Convert to text |
| `toJson` | Convert to JSON |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `file` | text | `toMarkdown` (required), `toText` (required), `toJson` (required) | File to convert. Base64 data URL or http(s) URL. |
| `fileType` | select | `toMarkdown`, `toText`, `toJson` | Type of file. Auto detects it from the content and name. One of `auto`, `docx`, `xlsx`, `pptx`, `odt`, `ods`, `odp`, `pdf`, `csv`, `html`, `xml`, `json`, `txt`. Default: `auto`. |
| `maxLength` | text | `toMarkdown`, `toText` | Maximum number of characters to return. |
| `headerRow` | select | `toJson` | Whether the first row has the column names. `true` or `false`. Default: `true`. |
| `sheet` | text | `toJson` | Name of the Excel sheet. Empty reads the first one. |

## Output

`data` is `{ content, fileType, fileName }`. For `toJson`, `content` is a list of rows (CSV, Excel) or an object (XML, JSON).

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason" }
```

Missing or invalid settings throw an error before anything runs.

## Example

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

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Old binary formats (`.doc`, `.xls`, `.ppt`) are not supported.
- Scanned PDFs have no text. Use the Tesseract OCR plugin on images of the pages.

See `skill.md` for the machine-readable description used by AI agents.
