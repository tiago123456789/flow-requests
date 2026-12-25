# Skill: HTML/CSS to PDF (PDF Munk) Plugin

**Name:** HtmlCssToPdfPlugin  
**Version:** 1.0.0  
**npm package:** html-css-to-pdf-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/html-css-to-pdf-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/html-css-to-pdf-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** HtmlCssToPdfPlugin

---

## Description

Create PDFs from HTML or web pages and merge, split, compress or protect them with PDF Munk. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create a PDF from HTML and CSS.
- Save a web page as PDF.
- Merge, split, compress, watermark or lock a PDF.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | PDF Munk API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `htmlToPdf` (default) | HTML to PDF | `POST /generatePdf` |
| `webPageToPdf` | Web page to PDF | `POST /generatePdf` |
| `mergePdfs` | Merge PDFs | `POST /pdf/merge` |
| `splitPdf` | Split PDF | `POST /pdf/split` |
| `compressPdf` | Compress PDF | `POST /compressPdf` |
| `addWatermark` | Add watermark | `POST /watermark` |
| `pdfToImages` | PDF to images | `POST /convert/pdf/image` |
| `imagesToPdf` | Images to PDF | `POST /convert/image/pdf` |
| `lockPdf` | Add password | `POST /lockPdf` |
| `unlockPdf` | Remove password | `POST /unlockPdf` |
| `parsePdf` | Read PDF content | `POST /pdf/parse` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `html` | code-editor | `htmlToPdf` (required) | HTML to convert. |
| `css` | code-editor | `htmlToPdf` | Styles of the HTML. |
| `additionalFields` | json-editor | most actions | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `webPageUrl` | text | `webPageToPdf` (required) | Address of the page to convert. |
| `fullPage` | select | `webPageToPdf` | Whether to capture the whole page. `true` or `false`. |
| `waitTill` | text | `webPageToPdf` | Milliseconds to wait before creating the PDF. |
| `urls` | text | `mergePdfs` (required) | Addresses of the PDFs, in order. Comma-separated or a JSON array. |
| `url` | text | `splitPdf` (required), `compressPdf` (required), `addWatermark` (required), `pdfToImages` (required), `lockPdf` (required), `unlockPdf` (required), `parsePdf` (required) | Public address of the PDF. |
| `splitMode` | select | `splitPdf` | How to split. One of `pages`, `each`, `chunks`. Default: `pages`. |
| `pages` | text | `splitPdf`, `pdfToImages`, `parsePdf` | Pages, such as 1-3,5. |
| `chunks` | text | `splitPdf` | Number of files to create. |
| `compression` | select | `compressPdf` | How much to compress. One of `low`, `medium`, `high`. Default: `medium`. |
| `watermarkText` | text | `addWatermark` (required) | Text of the watermark. |
| `opacity` | text | `addWatermark` | Opacity, from 0 to 1. |
| `angle` | text | `addWatermark` | Angle in degrees. |
| `imageFormat` | select | `pdfToImages` | Image format. One of `png`, `jpg`. Default: `png`. |
| `dpi` | text | `pdfToImages` | Image resolution. |
| `imageUrls` | text | `imagesToPdf` (required) | Addresses of the images, in order. Comma-separated or a JSON array. |
| `pdfPassword` | text | `lockPdf` (required), `unlockPdf` (required) | Password of the PDF. |
| `parseMode` | select | `parsePdf` | What to return. One of `text`, `layout`, `tables`, `full`. Default: `text`. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.htmlCssToPdfStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.htmlCssToPdfStep.output.data}}` — the full result
- `{{this.state.steps.htmlCssToPdfStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "HtmlCssToPdfPlugin",
  "name": "htmlCssToPdfStep",
  "setting": {
    "action": "htmlToPdf",
    "apiKey": "{{this.state.envData.HTML_CSS_TO_PDF_API_KEY}}",
    "html": "{{this.state.steps.previous.output.data.html}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
