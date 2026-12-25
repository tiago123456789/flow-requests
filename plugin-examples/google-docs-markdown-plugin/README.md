# Markdown to Google Docs Plugin

Create, replace, fill in and export Google Docs from Markdown. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-md-to-docs](https://www.npmjs.com/package/n8n-nodes-md-to-docs) (#66). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
GoogleDocsMarkdownPlugin
```

- npm package: `google-docs-markdown-plugin-flow-requests`
- CDN (browser): https://unpkg.com/google-docs-markdown-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/google-docs-markdown-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `GoogleDocsMarkdownPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `accessToken` | text | no | Google OAuth access token with access to Drive and Docs. |
| `clientId` | text | no | OAuth client ID, used with a refresh token. |
| `clientSecret` | text | no | OAuth client secret, used with a refresh token. |
| `refreshToken` | text | no | Refresh token that renews the access automatically. |

## Actions

| Action | What it does |
|---|---|
| `createDocument` (default) | Create document |
| `replaceDocument` | Replace document content |
| `appendText` | Add text at the end |
| `createFromTemplate` | Create from template |
| `exportDocument` | Export document |
| `testConnection` | Test connection |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `documentTitle` | text | `createDocument` (required), `createFromTemplate` (required) | Title of the new document. |
| `markdown` | textarea | `createDocument` (required), `replaceDocument` (required) | Markdown content. |
| `folderId` | text | `createDocument`, `createFromTemplate` | ID of the Drive folder. Empty saves it in My Drive. |
| `documentId` | text | `replaceDocument` (required), `appendText` (required), `exportDocument` (required) | ID of the document, from its URL. |
| `appendedText` | textarea | `appendText` (required) | Plain text to add at the end. |
| `templateDocumentId` | text | `createFromTemplate` (required) | ID of the document to copy. |
| `replacements` | json-editor | `createFromTemplate` (required) | Texts to replace, such as {"[[name]]":"Ana"}. JSON. |
| `exportFormat` | select | `exportDocument` | File format. One of `pdf`, `docx`, `odt`, `markdown`, `html`, `txt`. Default: `pdf`. |

## Output

`data` has the `id`, `name` and `url` of the document. `exportDocument` returns `{ base64, mimeType, fileName }`.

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
  "type": "GoogleDocsMarkdownPlugin",
  "name": "googleDocsMarkdownStep",
  "setting": {
    "action": "createDocument",
    "documentTitle": "{{this.state.steps.previous.output.data.documentTitle}}",
    "markdown": "{{this.state.steps.previous.output.data.markdown}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Keep credentials in environment variables, not in the flow.
- Provide an access token, or a client ID, client secret and refresh token.
- Google converts the Markdown, so headings, lists, tables, links and code keep their format.

See `skill.md` for the machine-readable description used by AI agents.
