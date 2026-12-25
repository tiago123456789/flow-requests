# Skill: PDF Vector Plugin

**Name:** PdfVectorPlugin  
**Version:** 1.0.0  
**npm package:** pdf-vector-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/pdf-vector-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/pdf-vector-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** PdfVectorPlugin

---

## Description

Parse documents, extract structured data and search academic papers with PDF Vector. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Turn a document into Markdown.
- Extract invoice, bank statement or ID data.
- Search academic papers.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | PDF Vector API key. |
| `domain` | text | yes | API domain of your region. Default: `global.pdfvector.com`. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `parse` (default) | Parse document | `POST /{documentType}/parse` |
| `ask` | Ask about document | `POST /{documentType}/ask` |
| `extract` | Extract structured data | `POST /{documentType}/extract` |
| `searchPapers` | Search papers | `POST /academic/search` |
| `fetchPapers` | Get papers by ID | `POST /academic/fetch` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `documentType` | select | `parse` (required), `ask` (required), `extract` (required) | Kind of document. One of `document`, `invoice`, `identity`, `bankStatement`. Default: `document`. |
| `url` | text | `parse` (required), `ask` (required), `extract` (required) | Public address of the document. |
| `parserModel` | select | `parse`, `ask`, `extract` | Processing model. One of `auto`, `nano`, `mini`, `pro`, `max`. Default: `auto`. |
| `additionalFields` | json-editor | `parse`, `ask`, `extract`, `searchPapers`, `fetchPapers` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `question` | textarea | `ask` (required) | Question about the document. |
| `extractPrompt` | textarea | `extract` (required) | What to extract. |
| `schema` | json-editor | `extract` (required) | JSON Schema of the data to return. JSON. |
| `query` | text | `searchPapers` (required) | Search text. |
| `providers` | text | `searchPapers` | Databases to search, such as semantic-scholar or arxiv. Comma-separated or a JSON array. Default: `semantic-scholar`. |
| `limit` | text | `searchPapers` | Maximum number of results to return. |
| `offset` | text | `searchPapers` | Number of results to skip. |
| `paperIds` | text | `fetchPapers` (required) | DOIs, PubMed IDs or other paper IDs. Comma-separated or a JSON array. |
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

- `{{this.state.steps.pdfVectorStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.pdfVectorStep.output.data}}` — the full result
- `{{this.state.steps.pdfVectorStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "PdfVectorPlugin",
  "name": "pdfVectorStep",
  "setting": {
    "action": "parse",
    "apiKey": "{{this.state.envData.PDF_VECTOR_API_KEY}}",
    "domain": "global.pdfvector.com",
    "documentType": "document",
    "url": "{{this.state.steps.previous.output.data.url}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
