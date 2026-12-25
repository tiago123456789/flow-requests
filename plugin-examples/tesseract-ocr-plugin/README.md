# Tesseract OCR Plugin

Read text from images with Tesseract, without an external OCR service. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-tesseractjs](https://www.npmjs.com/package/n8n-nodes-tesseractjs) (#96). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
TesseractOcrPlugin
```

- npm package: `tesseract-ocr-plugin-flow-requests`
- CDN (browser): https://unpkg.com/tesseract-ocr-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/tesseract-ocr-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `TesseractOcrPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `readText` (default) | Read text |
| `findBoxes` | Read text with positions |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `image` | text | `readText` (required), `findBoxes` (required) | Image file: PNG, JPEG, WebP, BMP or GIF. Base64 data URL or http(s) URL. |
| `language` | text | `readText`, `findBoxes` | Tesseract language codes, such as eng or eng+por. Default: `eng`. |
| `pageSegMode` | text | `readText`, `findBoxes` | How the text is laid out: 3 automatic, 6 one block, 7 one line, 11 sparse text. Default: `3`. |
| `whitelist` | text | `readText`, `findBoxes` | Only recognize these characters. |
| `area` | json-editor | `readText`, `findBoxes` | Part of the image, such as {"left":0,"top":0,"width":200,"height":50}. JSON. |
| `granularity` | select | `findBoxes` | Size of the returned parts. One of `words`, `lines`, `paragraphs`, `symbols`. Default: `words`. |
| `minConfidence` | text | `findBoxes` | Leave out parts below this confidence, from 0 to 100. Default: `0`. |

## Output

`readText` returns `{ text, confidence }`. `findBoxes` returns `{ text, confidence, items }`, where each item has `text`, `confidence` and `bbox`.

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
  "type": "TesseractOcrPlugin",
  "name": "tesseractOcrStep",
  "setting": {
    "action": "readText",
    "image": "{{this.state.steps.previous.output.data.image}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- The first run for a language downloads its data file.

See `skill.md` for the machine-readable description used by AI agents.
