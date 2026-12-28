# TOON Plugin

Convert JSON to TOON and back to use fewer tokens in AI prompts. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@tehw0lf/n8n-nodes-toon](https://www.npmjs.com/package/@tehw0lf/n8n-nodes-toon) (#76). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ToonPlugin
```

- npm package: `toon-plugin-flow-requests`
- CDN (browser): https://unpkg.com/toon-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/toon-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ToonPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `jsonToToon` (default) | JSON to TOON |
| `toonToJson` | TOON to JSON |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `json` | json-editor | `jsonToToon` (required) | JSON to convert. JSON. |
| `delimiter` | select | `jsonToToon` | Character between values. One of `comma`, `tab`, `pipe`. Default: `comma`. |
| `indent` | text | `jsonToToon`, `toonToJson` | Spaces per level. Default: `2`. |
| `keyFolding` | select | `jsonToToon` | Whether to join nested single keys, such as a.b.c. One of `off`, `safe`. Default: `off`. |
| `toon` | textarea | `toonToJson` (required) | TOON text to convert. |
| `expandPaths` | select | `toonToJson` | Whether to split keys such as a.b.c into objects. One of `off`, `safe`. Default: `off`. |
| `strict` | select | `toonToJson` | Whether to reject text with wrong counts or indentation. `true` or `false`. Default: `true`. |

## Output

`jsonToToon` returns `{ toon, jsonLength, toonLength }`. `toonToJson` returns the JSON value.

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
  "type": "ToonPlugin",
  "name": "toonStep",
  "setting": {
    "action": "jsonToToon",
    "json": "[{\"id\":1,\"name\":\"Ana\"}]"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- None.

See `skill.md` for the machine-readable description used by AI agents.
