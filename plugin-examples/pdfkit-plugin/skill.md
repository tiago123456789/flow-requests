# Skill: PDFKit Plugin

**Name:** PdfKitPlugin  
**Version:** 1.0.0  
**npm package:** pdfkit-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/pdfkit-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/pdfkit-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** PdfKitPlugin

---

## Description

Create PDFs from images or text with PDFKit, without an external service. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Join photos or scans into one PDF.
- Save plain text as a PDF.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `imagesToPdf` (default) | Images to PDF |
| `textToPdf` | Text to PDF |

## Settings per action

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

## Output shape

`data` is `{ base64, mimeType, fileName, pages }`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.pdfkitStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.pdfkitStep.output.data}}` — the full result
- `{{this.state.steps.pdfkitStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- `textToPdf` uses the built-in Helvetica font, which supports Western European characters only.
