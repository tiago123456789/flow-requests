# KorDoc Plugin

Convert Korean HWP and HWPX documents, and PDF, Excel or Word files, to Markdown or structured blocks. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-kordoc](https://www.npmjs.com/package/n8n-nodes-kordoc) (#85). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
KorDocPlugin
```

- npm package: `kordoc-plugin-flow-requests`
- CDN (browser): https://unpkg.com/kordoc-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/kordoc-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `KorDocPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `toMarkdown` (default) | Convert to Markdown |
| `toBlocks` | Convert to structured blocks |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `file` | text | `toMarkdown` (required), `toBlocks` (required) | HWP, HWPX, HWPML, PDF, XLS, XLSX or DOCX file. Base64 data URL or http(s) URL. |

## Output

`data` has `fileType`, `metadata` and `markdown`, or `blocks` for `toBlocks`.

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
  "type": "KorDocPlugin",
  "name": "kordocStep",
  "setting": {
    "action": "toMarkdown",
    "file": "{{this.state.steps.previous.output.data.file}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.

See `skill.md` for the machine-readable description used by AI agents.
