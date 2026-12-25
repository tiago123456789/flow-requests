# Skill: KorDoc Plugin

**Name:** KorDocPlugin  
**Version:** 1.0.0  
**npm package:** kordoc-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/kordoc-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/kordoc-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** KorDocPlugin

---

## Description

Convert Korean HWP and HWPX documents, and PDF, Excel or Word files, to Markdown or structured blocks. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Read a Hangul (HWP or HWPX) document in a flow.
- Turn Korean office documents into Markdown for an AI step.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `toMarkdown` (default) | Convert to Markdown |
| `toBlocks` | Convert to structured blocks |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `file` | text | `toMarkdown` (required), `toBlocks` (required) | HWP, HWPX, HWPML, PDF, XLS, XLSX or DOCX file. Base64 data URL or http(s) URL. |

## Output shape

`data` has `fileType`, `metadata` and `markdown`, or `blocks` for `toBlocks`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.kordocStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.kordocStep.output.data}}` — the full result
- `{{this.state.steps.kordocStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
