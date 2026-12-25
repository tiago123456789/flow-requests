# Skill: Puppeteer Plugin

**Name:** PuppeteerPlugin  
**Version:** 1.0.0  
**npm package:** puppeteer-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/puppeteer-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/puppeteer-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** PuppeteerPlugin

---

## Description

Control a remote Chrome browser with Puppeteer to read pages, take screenshots, create PDFs or run scripts. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Capture or read a page that needs JavaScript.
- Fill in forms or click through a site with your own script.
- Use your own browser server instead of a scraping API.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `browserWSEndpoint` | text | yes | Remote Chrome, such as wss://production-sfo.browserless.io?token=... or ws://localhost:9222/devtools/browser/ID. |

## Actions (`action`)

| Action | What it does |
|---|---|
| `getContent` (default) | Get page content |
| `screenshot` | Take screenshot |
| `pdf` | Create PDF |
| `runScript` | Run custom script |

## Settings per action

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

## Output shape

`data` depends on the action: page content, `{ base64, mimeType, fileName }`, or the value your script returns.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.puppeteerStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.puppeteerStep.output.data}}` — the full result
- `{{this.state.steps.puppeteerStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.
- `runScript` runs your code on the runner. Do not build the script from untrusted input.
