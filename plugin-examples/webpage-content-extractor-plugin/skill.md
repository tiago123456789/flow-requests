# Skill: Webpage Content Extractor Plugin

**Name:** WebpageContentExtractorPlugin  
**Version:** 1.0.0  
**npm package:** webpage-content-extractor-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/webpage-content-extractor-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/webpage-content-extractor-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** WebpageContentExtractorPlugin

---

## Description

Extract the readable article from a web page or HTML, without menus and ads. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Get the main text of an article before summarizing it.
- Read the title, author and excerpt of a page.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `fromUrl` (default) | Extract from URL |
| `fromHtml` | Extract from HTML |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `url` | text | `fromUrl` (required) | Address of the page. |
| `contentFormat` | select | `fromUrl`, `fromHtml` | Format of the content. One of `text`, `html`, `markdown`. Default: `text`. |
| `maxLength` | text | `fromUrl`, `fromHtml` | Maximum number of characters to return. |
| `userAgent` | text | `fromUrl` | User agent sent when downloading the page. |
| `html` | code-editor | `fromHtml` (required) | Page source to read. |
| `baseUrl` | text | `fromHtml` | Page address used to complete relative links. |

## Output shape

`data` has `title`, `byline`, `excerpt`, `siteName`, `lang`, `publishedTime`, `length` and `content`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.webpageContentExtractorStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.webpageContentExtractorStep.output.data}}` — the full result
- `{{this.state.steps.webpageContentExtractorStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "WebpageContentExtractorPlugin",
  "name": "webpageContentExtractorStep",
  "setting": {
    "action": "fromUrl",
    "url": "https://example.com/article"
  }
}
```

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
