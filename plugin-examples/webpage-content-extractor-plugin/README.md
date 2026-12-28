# Webpage Content Extractor Plugin

Extract the readable article from a web page or HTML, without menus and ads. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-webpage-content-extractor](https://www.npmjs.com/package/n8n-nodes-webpage-content-extractor) (#17). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
WebpageContentExtractorPlugin
```

- npm package: `webpage-content-extractor-plugin-flow-requests`
- CDN (browser): https://unpkg.com/webpage-content-extractor-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/webpage-content-extractor-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `WebpageContentExtractorPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `fromUrl` (default) | Extract from URL |
| `fromHtml` | Extract from HTML |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `url` | text | `fromUrl` (required) | Address of the page. |
| `contentFormat` | select | `fromUrl`, `fromHtml` | Format of the content. One of `text`, `html`, `markdown`. Default: `text`. |
| `maxLength` | text | `fromUrl`, `fromHtml` | Maximum number of characters to return. |
| `userAgent` | text | `fromUrl` | User agent sent when downloading the page. |
| `html` | code-editor | `fromHtml` (required) | Page source to read. |
| `baseUrl` | text | `fromHtml` | Page address used to complete relative links. |

## Output

`data` has `title`, `byline`, `excerpt`, `siteName`, `lang`, `publishedTime`, `length` and `content`.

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
  "type": "WebpageContentExtractorPlugin",
  "name": "webpageContentExtractorStep",
  "setting": {
    "action": "fromUrl",
    "url": "https://example.com/article"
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
