# Skill: Tesseract OCR Plugin

**Name:** TesseractOcrPlugin  
**Version:** 1.0.0  
**npm package:** tesseract-ocr-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/tesseract-ocr-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/tesseract-ocr-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** TesseractOcrPlugin

---

## Description

Read text from images with Tesseract, without an external OCR service. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Read text from a scan, photo or screenshot.
- Find the position of words in an image.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `readText` (default) | Read text |
| `findBoxes` | Read text with positions |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `image` | text | `readText` (required), `findBoxes` (required) | Image file: PNG, JPEG, WebP, BMP or GIF. Base64 data URL or http(s) URL. |
| `language` | text | `readText`, `findBoxes` | Tesseract language codes, such as eng or eng+por. Default: `eng`. |
| `pageSegMode` | text | `readText`, `findBoxes` | How the text is laid out: 3 automatic, 6 one block, 7 one line, 11 sparse text. Default: `3`. |
| `whitelist` | text | `readText`, `findBoxes` | Only recognize these characters. |
| `area` | json-editor | `readText`, `findBoxes` | Part of the image, such as {"left":0,"top":0,"width":200,"height":50}. JSON. |
| `granularity` | select | `findBoxes` | Size of the returned parts. One of `words`, `lines`, `paragraphs`, `symbols`. Default: `words`. |
| `minConfidence` | text | `findBoxes` | Leave out parts below this confidence, from 0 to 100. Default: `0`. |

## Output shape

`readText` returns `{ text, confidence }`. `findBoxes` returns `{ text, confidence, items }`, where each item has `text`, `confidence` and `bbox`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.tesseractOcrStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.tesseractOcrStep.output.data}}` — the full result
- `{{this.state.steps.tesseractOcrStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- The first run for a language downloads its data file.
