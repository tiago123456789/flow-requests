# PDF Noodle (pdforge) Plugin

Create PDFs from templates, HTML or Markdown and edit them with PDF Noodle, previously pdforge. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-pdforge](https://www.npmjs.com/package/n8n-nodes-pdforge) (#81). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
PdfNoodlePlugin
```

- npm package: `pdf-noodle-plugin-flow-requests`
- CDN (browser): https://unpkg.com/pdf-noodle-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/pdf-noodle-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `PdfNoodlePlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | PDF Noodle API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `renderTemplate` (default) | Create PDF from template | `POST /pdf/sync` |
| `renderTemplateAsync` | Create PDF from template in background | `POST /pdf/async` |
| `htmlToPdf` | HTML to PDF | `POST /html-to-pdf/sync` |
| `htmlToPdfAsync` | HTML to PDF in background | `POST /html-to-pdf/async` |
| `markdownToPdf` | Markdown to PDF | `POST /tools/convert-markdown-to-pdf` |
| `mergePdfs` | Merge PDFs | `POST /tools/merge-pdfs` |
| `splitPdf` | Split PDF | `POST /tools/split-pdf` |
| `compressPdf` | Compress PDF | `POST /tools/compress-pdf` |
| `getPdfStatus` | Get PDF status | `GET /pdf/status/{requestId}` |
| `getToolStatus` | Get tool status | `GET /tools/status/{requestId}` |
| `listTemplates` | List templates | `GET /integration/templates` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `designId` | text | `renderTemplate` (required), `renderTemplateAsync` (required) | ID of the template. |
| `templateData` | json-editor | `renderTemplate`, `renderTemplateAsync` | Values for the template variables. JSON. Default: `{}`. |
| `additionalFields` | json-editor | `renderTemplate`, `renderTemplateAsync`, `htmlToPdf`, `htmlToPdfAsync`, `markdownToPdf`, `mergePdfs`, `splitPdf`, `compressPdf` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `webhookUrl` | text | `renderTemplateAsync` (required), `htmlToPdfAsync` (required) | Public URL that receives event notifications. |
| `html` | code-editor | `htmlToPdf` (required), `htmlToPdfAsync` (required) | HTML to convert. |
| `markdown` | textarea | `markdownToPdf` (required) | Markdown to convert. |
| `pdfOptions` | json-editor | `markdownToPdf` | Options such as {"format":"A4"}. JSON. |
| `fileName` | text | `markdownToPdf`, `mergePdfs`, `splitPdf`, `compressPdf` | File name including the extension. |
| `urls` | text | `mergePdfs` (required) | Addresses of the PDFs, in order. Comma-separated or a JSON array. |
| `url` | text | `splitPdf` (required), `compressPdf` (required) | Public address of the PDF. |
| `interval` | text | `splitPdf` (required) | Pages in each new file. Default: `1`. |
| `compressLevel` | select | `compressPdf` | How much to compress. One of `low`, `medium`, `high`. Default: `medium`. |
| `requestId` | text | `getPdfStatus` (required), `getToolStatus` (required) | Request ID returned by an earlier action. |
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
  "type": "PdfNoodlePlugin",
  "name": "pdfNoodleStep",
  "setting": {
    "action": "renderTemplate",
    "apiKey": "{{this.state.envData.PDF_NOODLE_API_KEY}}",
    "designId": "{{this.state.steps.previous.output.data.designId}}"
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

See `skill.md` for the machine-readable description used by AI agents.
