# Skill: Markdown to Google Docs Plugin

**Name:** GoogleDocsMarkdownPlugin  
**Version:** 1.0.0  
**npm package:** google-docs-markdown-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/google-docs-markdown-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/google-docs-markdown-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** GoogleDocsMarkdownPlugin

---

## Description

Create, replace, fill in and export Google Docs from Markdown. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Save an AI answer as a formatted Google Doc.
- Fill in a Google Docs template.
- Export a Google Doc to PDF, Word or Markdown.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `accessToken` | text | no | Google OAuth access token with access to Drive and Docs. |
| `clientId` | text | no | OAuth client ID, used with a refresh token. |
| `clientSecret` | text | no | OAuth client secret, used with a refresh token. |
| `refreshToken` | text | no | Refresh token that renews the access automatically. |

## Actions (`action`)

| Action | What it does |
|---|---|
| `createDocument` (default) | Create document |
| `replaceDocument` | Replace document content |
| `appendText` | Add text at the end |
| `createFromTemplate` | Create from template |
| `exportDocument` | Export document |
| `testConnection` | Test connection |

## Settings per action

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

## Output shape

`data` has the `id`, `name` and `url` of the document. `exportDocument` returns `{ base64, mimeType, fileName }`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.googleDocsMarkdownStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.googleDocsMarkdownStep.output.data}}` — the full result
- `{{this.state.steps.googleDocsMarkdownStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Keep credentials in environment variables, not in the flow.
- Provide an access token, or a client ID, client secret and refresh token.
- Google converts the Markdown, so headings, lists, tables, links and code keep their format.
