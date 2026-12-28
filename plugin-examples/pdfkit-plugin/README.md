# PDFKit Plugin

Create PDFs from images or text with PDFKit, without an external service. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-pdfkit](https://www.npmjs.com/package/n8n-nodes-pdfkit) (#19). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
PdfKitPlugin
```

- npm package: `pdfkit-plugin-flow-requests`
- CDN (browser): https://unpkg.com/pdfkit-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/pdfkit-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `PdfKitPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `imagesToPdf` (default) | Images to PDF |
| `textToPdf` | Text to PDF |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `images` | json-editor | `imagesToPdf` (required) | JSON array of image URLs or Base64 data URLs, PNG or JPEG. JSON. |
| `pageSize` | select | `imagesToPdf` | Page size. Image uses the size of each image. One of `image`, `A4`, `LETTER`, `LEGAL`. Default: `image`. |
| `margin` | text | `imagesToPdf` | Margin in points. Default: `0`. |
| `fileName` | text | `imagesToPdf`, `textToPdf` | Name of the PDF. Default: `document.pdf`. |
| `text` | textarea | `textToPdf` (required) | Text of the document. |
| `heading` | text | `textToPdf` | Title at the top of the first page. |
| `textPageSize` | select | `textToPdf` | Paper size. One of `A4`, `LETTER`, `LEGAL`. Default: `A4`. |
| `textMargin` | text | `textToPdf` | Margin in points. Default: `50`. |
| `fontSize` | text | `textToPdf` | Font size in points. Default: `12`. |

## Output

`data` is `{ base64, mimeType, fileName, pages }`.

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
  "type": "PdfKitPlugin",
  "name": "pdfkitStep",
  "setting": {
    "action": "imagesToPdf",
    "images": "{{this.state.steps.previous.output.data.images}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- `textToPdf` uses the built-in Helvetica font, which supports Western European characters only.

See `skill.md` for the machine-readable description used by AI agents.
