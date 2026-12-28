# PDF.co Plugin

Convert, merge, split, edit, protect and read PDFs with PDF.co. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-pdfco](https://www.npmjs.com/package/n8n-nodes-pdfco) (#31). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
PdfCoPlugin
```

- npm package: `pdf-co-plugin-flow-requests`
- CDN (browser): https://unpkg.com/pdf-co-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/pdf-co-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `PdfCoPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | PDF.co API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `convertFromPdf` (default) | Convert PDF to another format | `POST /v1/pdf/convert/to/{outputType}` |
| `htmlToPdf` | HTML to PDF | `POST /v1/pdf/convert/from/html` |
| `webPageToPdf` | Web page to PDF | `POST /v1/pdf/convert/from/url` |
| `documentToPdf` | Word document to PDF | `POST /v1/pdf/convert/from/doc` |
| `mergePdfs` | Merge PDFs | `POST /v1/pdf/merge` |
| `splitPdf` | Split PDF | `POST /v1/pdf/split` |
| `compressPdf` | Compress PDF | `POST /v2/pdf/compress` |
| `deletePages` | Delete pages | `POST /v1/pdf/edit/delete-pages` |
| `addText` | Add text | `POST /v1/pdf/edit/add` |
| `fillForm` | Fill in form | `POST /v1/pdf/edit/add` |
| `replaceText` | Replace text | `POST /v1/pdf/edit/replace-text` |
| `protectPdf` | Add password | `POST /v1/pdf/security/add` |
| `unlockPdf` | Remove password | `POST /v1/pdf/security/remove` |
| `makeSearchable` | Make scanned PDF searchable | `POST /v1/pdf/makesearchable` |
| `parseInvoice` | Read invoice with AI | `POST /v1/ai-invoice-parser` |
| `getInfo` | Get PDF information | `POST /v1/pdf/info` |
| `createBarcode` | Create barcode | `POST /v1/barcode/generate` |
| `readBarcodes` | Read barcodes | `POST /v1/barcode/read/from/url` |
| `getJob` | Get background job | `POST /v1/job/check` |
| `getBalance` | Get credit balance | `GET /v1/account/credit/balance` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `outputType` | select | `convertFromPdf` (required) | Format to convert to. One of `text`, `csv`, `json`, `xlsx`, `xml`, `html`, `jpg`, `png`. Default: `text`. |
| `url` | text | `convertFromPdf` (required), `documentToPdf` (required), `splitPdf` (required), `compressPdf` (required), `deletePages` (required), `addText` (required), `fillForm` (required), `replaceText` (required), `protectPdf` (required), `unlockPdf` (required), `makeSearchable` (required), `parseInvoice` (required), `getInfo` (required), `readBarcodes` (required) | Address of the source file. |
| `pages` | text | `convertFromPdf`, `deletePages` (required), `makeSearchable`, `readBarcodes` | Pages, such as 0,2-5. The first page is 0. |
| `inline` | select | `convertFromPdf` | Whether to return the content in the response. `true` or `false`. |
| `pdfPassword` | text | `convertFromPdf`, `unlockPdf` (required), `getInfo` | Current password of the PDF. |
| `background` | select | `convertFromPdf`, `htmlToPdf`, `webPageToPdf`, `documentToPdf`, `mergePdfs`, `splitPdf`, `compressPdf`, `deletePages`, `addText`, `fillForm`, `replaceText`, `protectPdf`, `unlockPdf`, `makeSearchable`, `parseInvoice` | Whether to run in the background and return a jobId. `true` or `false`. |
| `additionalFields` | json-editor | `convertFromPdf`, `htmlToPdf`, `webPageToPdf`, `documentToPdf`, `mergePdfs`, `splitPdf`, `compressPdf`, `deletePages`, `addText`, `fillForm`, `replaceText`, `protectPdf`, `unlockPdf`, `makeSearchable`, `parseInvoice`, `getInfo`, `createBarcode`, `readBarcodes` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `html` | code-editor | `htmlToPdf` (required) | HTML to convert. |
| `paperSize` | text | `htmlToPdf`, `webPageToPdf` | Paper size, such as A4 or Letter. |
| `orientation` | select | `htmlToPdf`, `webPageToPdf` | Page orientation. One of `Portrait`, `Landscape`. |
| `fileName` | text | `htmlToPdf`, `webPageToPdf`, `documentToPdf`, `mergePdfs`, `splitPdf`, `compressPdf`, `deletePages`, `addText`, `fillForm`, `replaceText`, `protectPdf`, `unlockPdf`, `makeSearchable`, `createBarcode` | File name including the extension. |
| `webPageUrl` | text | `webPageToPdf` (required) | Address of the page to convert. |
| `urls` | text | `mergePdfs` (required) | Addresses of the PDFs, in order and separated by commas. |
| `splitPages` | text | `splitPdf` (required) | Pages of each new file, such as 1-2,3- . The first page is 1. |
| `annotations` | json-editor | `addText` (required) | JSON array such as [{"text":"Paid","x":50,"y":50,"pages":"0","size":20}]. JSON. |
| `formFields` | json-editor | `fillForm` (required) | JSON array such as [{"fieldName":"name","pages":"0","text":"Ana"}]. JSON. |
| `searchStrings` | text | `replaceText` (required) | Texts to replace. Comma-separated or a JSON array. |
| `replaceStrings` | text | `replaceText` (required) | New texts, in the same order. Comma-separated or a JSON array. |
| `ownerPassword` | text | `protectPdf` (required) | Password that allows changing the PDF. |
| `userPassword` | text | `protectPdf` | Password that opens the PDF. |
| `ocrLanguage` | text | `makeSearchable` | OCR language, such as eng or por. Default: `eng`. |
| `barcodeValue` | text | `createBarcode` (required) | Value of the barcode. |
| `barcodeType` | text | `createBarcode` (required) | Barcode type, such as QRCode or Code128. Default: `QRCode`. |
| `barcodeTypes` | text | `readBarcodes` (required) | Barcode types to look for. Default: `QRCode`. |
| `jobid` | text | `getJob` (required) | Job ID of a background task. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason", "status": 401 }
```

Missing or invalid settings throw an error before anything runs.

## Example

```json
{
  "type": "PdfCoPlugin",
  "name": "pdfCoStep",
  "setting": {
    "action": "convertFromPdf",
    "apiKey": "{{this.state.envData.PDF_CO_API_KEY}}",
    "outputType": "text",
    "url": "{{this.state.steps.previous.output.data.url}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Results are links that expire after about one hour. Set `background` to `true` for large files, then call `getJob`.

See `skill.md` for the machine-readable description used by AI agents.
