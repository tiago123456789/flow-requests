# Skill: Netvy Plugin

**Name:** NetvyPlugin  
**Version:** 1.0.0  
**npm package:** netvy-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/netvy-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/netvy-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** NetvyPlugin

---

## Description

Work with tickets, articles, sales orders, companies and offers in the Netvy ERP and CRM. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create or update a support ticket in Netvy.
- Read articles, companies or sales orders.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Netvy API address. Default: `https://coapi.netvy.net`. |
| `username` | text | yes | Netvy user. |
| `password` | text | yes | Netvy password. |
| `license` | text | no | Netvy license, if your account needs one. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.netvyStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.netvyStep.output.data}}` — the full result
- `{{this.state.steps.netvyStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Use the API address of your own Netvy installation if the default address does not accept your sign-in.
