# Skill: Document Generator Plugin

**Name:** DocumentGeneratorPlugin  
**Version:** 1.0.0  
**npm package:** document-generator-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/document-generator-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/document-generator-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** DocumentGeneratorPlugin

---

## Description

Fill in Handlebars templates to create emails, HTML pages or any text. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create an email or HTML page from data.
- List many records in one document.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `render` (default) | Fill in template |
| `renderFromUrl` | Fill in template from URL |
| `renderList` | Create one document from many items |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `template` | code-editor | `render` (required), `renderList` (required) | Handlebars template, such as Hello {{name}}. |
| `data` | json-editor | `render`, `renderFromUrl` | Values for the template: an object, or an array for one document per item. JSON. Default: `{}`. |
| `escapeHtml` | select | `render`, `renderFromUrl`, `renderList` | Whether to escape HTML in values. Turn off for plain text. `true` or `false`. Default: `true`. |
| `templateUrl` | text | `renderFromUrl` (required) | Address of the template. |
| `items` | json-editor | `renderList` (required) | JSON array, available in the template as items. JSON. |

## Output shape

`data` is the text, or a list of texts if `data` is an array.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.documentGeneratorStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.documentGeneratorStep.output.data}}` — the full result
- `{{this.state.steps.documentGeneratorStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Extra helpers: `uppercase`, `lowercase`, `json`, `default`, `eq`, `gt`, `lt`, `formatNumber` and `formatDate`.
- `{{...}}` in the template belongs to Handlebars, so Flow Requests expressions do not work there. Use them in `data` or `items`.
