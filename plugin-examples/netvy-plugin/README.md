# Netvy Plugin

Work with tickets, articles, sales orders, companies and offers in the Netvy ERP and CRM. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@onyxsoft/n8n-nodes-netvy](https://www.npmjs.com/package/@onyxsoft/n8n-nodes-netvy) (#37). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
NetvyPlugin
```

- npm package: `netvy-plugin-flow-requests`
- CDN (browser): https://unpkg.com/netvy-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/netvy-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `NetvyPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Netvy API address. Default: `https://coapi.netvy.net`. |
| `username` | text | yes | Netvy user. |
| `password` | text | yes | Netvy password. |
| `license` | text | no | Netvy license, if your account needs one. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `listTickets` | List tickets | `GET /crm/api/v1/tickets` |
| `getTicket` | Get ticket | `GET /crm/api/v1/tickets/{ticketId}` |
| `createTicket` (default) | Create ticket | `POST /crm/api/v1/tickets` |
| `updateTicket` | Update ticket | `PATCH /crm/api/v1/tickets/{ticketId}` |
| `deleteTicket` | Delete ticket | `DELETE /crm/api/v1/tickets/{ticketId}` |
| `listArticles` | List articles | `GET /wms/api/v1/articulos` |
| `getArticle` | Get article | `GET /wms/api/v1/articulos/{articleId}` |
| `createArticle` | Create article | `POST /wms/api/v1/articulos` |
| `updateArticle` | Update article | `PATCH /wms/api/v1/articulos/{articleId}` |
| `listOrders` | List sales orders | `GET /ventas/api/v1/pedidos` |
| `getOrder` | Get sales order | `GET /ventas/api/v1/pedidos/{orderId}` |
| `createOrder` | Create sales order | `POST /ventas/api/v1/pedidos` |
| `listCompanies` | List companies | `GET /api/v1/empresas` |
| `listOffers` | List offers | `GET /crm/api/v1/ofertas` |
| `getMe` | Get my user | `GET /api/v1/auth/me` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `additionalFields` | json-editor | `listTickets`, `createTicket`, `updateTicket`, `listArticles`, `listOrders`, `listCompanies`, `listOffers` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `ticketId` | text | `getTicket` (required), `updateTicket` (required), `deleteTicket` (required) | ID of the ticket. |
| `mailingId` | text | `createTicket` (required) | Mailing ID (mailingID) the ticket belongs to. |
| `ticketTitle` | text | `createTicket` (required), `updateTicket` | Title of the ticket. |
| `ticketDescription` | textarea | `createTicket`, `updateTicket` | Description of the ticket. |
| `priorityId` | text | `createTicket`, `updateTicket` | ID of the priority. |
| `typeId` | text | `createTicket`, `updateTicket` | ID of the ticket type. |
| `articleId` | text | `getArticle` (required), `updateArticle` (required) | ID of the article. |
| `article` | json-editor | `createArticle` (required), `updateArticle` (required) | Article fields, as defined by Netvy. JSON. |
| `orderId` | text | `getOrder` (required) | ID of the sales order. |
| `order` | json-editor | `createOrder` (required) | Order fields, as defined by Netvy. JSON. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason", "status": 401 }
```

Missing or invalid settings throw an error before anything runs.

## Example

```json
{
  "type": "NetvyPlugin",
  "name": "netvyStep",
  "setting": {
    "action": "createTicket",
    "baseUrl": "{{this.state.envData.NETVY_BASE_URL}}",
    "username": "your-username",
    "password": "{{this.state.envData.NETVY_PASSWORD}}",
    "mailingId": "{{this.state.steps.previous.output.data.mailingId}}",
    "ticketTitle": "{{this.state.steps.previous.output.data.ticketTitle}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Use the API address of your own Netvy installation if the default address does not accept your sign-in.

See `skill.md` for the machine-readable description used by AI agents.
