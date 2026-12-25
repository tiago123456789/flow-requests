# Puppeteer Plugin

Control a remote Chrome browser with Puppeteer to read pages, take screenshots, create PDFs or run scripts. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-puppeteer](https://www.npmjs.com/package/n8n-nodes-puppeteer) (#64). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
PuppeteerPlugin
```

- npm package: `puppeteer-plugin-flow-requests`
- CDN (browser): https://unpkg.com/puppeteer-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/puppeteer-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `PuppeteerPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `browserWSEndpoint` | text | yes | Remote Chrome, such as wss://production-sfo.browserless.io?token=... or ws://localhost:9222/devtools/browser/ID. |

## Actions

| Action | What it does |
|---|---|
| `getContent` (default) | Get page content |
| `screenshot` | Take screenshot |
| `pdf` | Create PDF |
| `runScript` | Run custom script |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `url` | text | `getContent` (required), `screenshot` (required), `pdf` (required), `runScript` | Page to open. |
| `selector` | text | `getContent` | Return only the elements that match this CSS selector. |
| `waitUntil` | select | `getContent`, `screenshot`, `pdf`, `runScript` | When the page counts as loaded. One of `load`, `domcontentloaded`, `networkidle0`, `networkidle2`. Default: `load`. |
| `waitForSelector` | text | `getContent`, `screenshot`, `pdf`, `runScript` | CSS selector to wait for before continuing. |
| `timeout` | text | `getContent`, `screenshot`, `pdf`, `runScript` | Maximum wait in milliseconds. Default: `30000`. |
| `headers` | json-editor | `getContent`, `screenshot`, `pdf`, `runScript` | Extra request headers. JSON. |
| `viewportWidth` | text | `getContent`, `screenshot`, `runScript` | Browser width in pixels. |
| `viewportHeight` | text | `getContent`, `screenshot`, `runScript` | Browser height in pixels. |
| `imageType` | select | `screenshot` | Image format. One of `png`, `jpeg`, `webp`. Default: `png`. |
| `fullPage` | select | `screenshot` | Whether to capture the whole page. `true` or `false`. Default: `false`. |
| `paperFormat` | select | `pdf` | Paper size. One of `A4`, `Letter`, `Legal`, `A3`. Default: `A4`. |
| `landscape` | select | `pdf` | Whether to use landscape orientation. `true` or `false`. Default: `false`. |
| `printBackground` | select | `pdf` | Whether to print backgrounds. `true` or `false`. Default: `true`. |
| `script` | code-editor | `runScript` (required) | JavaScript that receives page and browser. Its return value becomes the result. |

## Output

`data` depends on the action: page content, `{ base64, mimeType, fileName }`, or the value your script returns.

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
  "type": "PuppeteerPlugin",
  "name": "puppeteerStep",
  "setting": {
    "action": "getContent",
    "browserWSEndpoint": "{{this.state.envData.PUPPETEER_BROWSER_WSENDPOINT}}",
    "url": "https://example.com"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.
- `runScript` runs your code on the runner. Do not build the script from untrusted input.

See `skill.md` for the machine-readable description used by AI agents.
