# Document Generator Plugin

Fill in Handlebars templates to create emails, HTML pages or any text. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-document-generator](https://www.npmjs.com/package/n8n-nodes-document-generator) (#12). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
DocumentGeneratorPlugin
```

- npm package: `document-generator-plugin-flow-requests`
- CDN (browser): https://unpkg.com/document-generator-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/document-generator-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `DocumentGeneratorPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `render` (default) | Fill in template |
| `renderFromUrl` | Fill in template from URL |
| `renderList` | Create one document from many items |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `template` | code-editor | `render` (required), `renderList` (required) | Handlebars template, such as Hello {{name}}. |
| `data` | json-editor | `render`, `renderFromUrl` | Values for the template: an object, or an array for one document per item. JSON. Default: `{}`. |
| `escapeHtml` | select | `render`, `renderFromUrl`, `renderList` | Whether to escape HTML in values. Turn off for plain text. `true` or `false`. Default: `true`. |
| `templateUrl` | text | `renderFromUrl` (required) | Address of the template. |
| `items` | json-editor | `renderList` (required) | JSON array, available in the template as items. JSON. |

## Output

`data` is the text, or a list of texts if `data` is an array.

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
  "type": "DocumentGeneratorPlugin",
  "name": "documentGeneratorStep",
  "setting": {
    "action": "render",
    "template": "<h1>Hello {{name}}</h1>"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Extra helpers: `uppercase`, `lowercase`, `json`, `default`, `eq`, `gt`, `lt`, `formatNumber` and `formatDate`.
- `{{...}}` in the template belongs to Handlebars, so Flow Requests expressions do not work there. Use them in `data` or `items`.

See `skill.md` for the machine-readable description used by AI agents.
