# Skill: TOON Plugin

**Name:** ToonPlugin  
**Version:** 1.0.0  
**npm package:** toon-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/toon-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/toon-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ToonPlugin

---

## Description

Convert JSON to TOON and back to use fewer tokens in AI prompts. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Shrink JSON before sending it to an AI model.
- Read a TOON answer from an AI model.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `jsonToToon` (default) | JSON to TOON |
| `toonToJson` | TOON to JSON |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `json` | json-editor | `jsonToToon` (required) | JSON to convert. JSON. |
| `delimiter` | select | `jsonToToon` | Character between values. One of `comma`, `tab`, `pipe`. Default: `comma`. |
| `indent` | text | `jsonToToon`, `toonToJson` | Spaces per level. Default: `2`. |
| `keyFolding` | select | `jsonToToon` | Whether to join nested single keys, such as a.b.c. One of `off`, `safe`. Default: `off`. |
| `toon` | textarea | `toonToJson` (required) | TOON text to convert. |
| `expandPaths` | select | `toonToJson` | Whether to split keys such as a.b.c into objects. One of `off`, `safe`. Default: `off`. |
| `strict` | select | `toonToJson` | Whether to reject text with wrong counts or indentation. `true` or `false`. Default: `true`. |

## Output shape

`jsonToToon` returns `{ toon, jsonLength, toonLength }`. `toonToJson` returns the JSON value.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.toonStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.toonStep.output.data}}` — the full result
- `{{this.state.steps.toonStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- None.
