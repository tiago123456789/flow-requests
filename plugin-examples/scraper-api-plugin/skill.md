# Skill: ScraperAPI Plugin

**Name:** ScraperApiPlugin  
**Version:** 1.0.0  
**npm package:** scraper-api-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/scraper-api-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/scraper-api-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ScraperApiPlugin

---

## Description

Fetch web pages through ScraperAPI and get structured data from Google, Amazon, Walmart and eBay. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Scrape a page that blocks normal requests.
- Get Google or store results as JSON.
- Crawl a website in the background.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | ScraperAPI key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `scrape` (default) | Scrape page | `GET /` |
| `googleSearch` | Google search | `GET /structured/google/search` |
| `googleNews` | Google News | `GET /structured/google/news` |
| `googleShopping` | Google Shopping | `GET /structured/google/shopping` |
| `googleJobs` | Google Jobs | `GET /structured/google/jobs` |
| `amazonProduct` | Amazon product | `GET /structured/amazon/product` |
| `amazonSearch` | Amazon search | `GET /structured/amazon/search` |
| `walmartSearch` | Walmart search | `GET /structured/walmart/search` |
| `walmartProduct` | Walmart product | `GET /structured/walmart/product` |
| `ebaySearch` | eBay search | `GET /structured/ebay/search/v2` |
| `startCrawl` | Start crawl | `POST /job` |
| `getCrawl` | Get crawl status | `GET /job/{jobId}/status` |
| `getAccount` | Get account usage | `GET /account` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `url` | text | `scrape` (required), `startCrawl` (required) | Page address, starting with https://. |
| `render` | select | `scrape` | Whether to run the page's JavaScript. `true` or `false`. |
| `countryCode` | text | `scrape`, `googleSearch`, `googleNews`, `googleShopping`, `googleJobs`, `amazonProduct`, `amazonSearch`, `ebaySearch` | Country of the proxy, such as us. |
| `premium` | select | `scrape` | Whether to use premium proxies. `true` or `false`. |
| `outputFormat` | select | `scrape` | Format of the content. One of `markdown`, `text`, `json`. |
| `autoparse` | select | `scrape` | Whether to parse supported sites into JSON. `true` or `false`. |
| `waitForSelector` | text | `scrape` | CSS selector to wait for. Needs rendering. |
| `additionalFields` | json-editor | `scrape`, `googleSearch`, `googleNews`, `googleShopping`, `googleJobs`, `amazonProduct`, `amazonSearch`, `walmartSearch`, `walmartProduct`, `ebaySearch`, `startCrawl` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `query` | text | `googleSearch` (required), `googleNews` (required), `googleShopping` (required), `googleJobs` (required), `amazonSearch` (required), `walmartSearch` (required), `ebaySearch` (required) | Search text. |
| `tld` | text | `googleSearch`, `googleNews`, `googleShopping`, `googleJobs`, `amazonProduct`, `amazonSearch`, `ebaySearch` | Domain ending of the store, such as com or co.uk. |
| `asin` | text | `amazonProduct` (required) | Amazon product ID. |
| `productId` | text | `walmartProduct` (required) | ID of the product. |
| `maxDepth` | text | `startCrawl` | How many links deep to go. Default: `1`. |
| `urlRegexpInclude` | text | `startCrawl` (required) | Regular expression of the URLs to crawl. |
| `callbackUrl` | text | `startCrawl` (required) | URL that receives each crawled page. |
| `jobId` | text | `getCrawl` (required) | ID of the job returned when it was started. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.scraperApiStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.scraperApiStep.output.data}}` — the full result
- `{{this.state.steps.scraperApiStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "ScraperApiPlugin",
  "name": "scraperApiStep",
  "setting": {
    "action": "scrape",
    "apiKey": "{{this.state.envData.SCRAPER_API_API_KEY}}",
    "url": "{{this.state.steps.previous.output.data.url}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
