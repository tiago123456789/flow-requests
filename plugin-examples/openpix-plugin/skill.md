# Skill: OpenPix Plugin

**Name:** OpenPixPlugin  
**Version:** 1.0.0  
**npm package:** openpix-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/openpix-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/openpix-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** OpenPixPlugin

---

## Description

Create, read and refund Pix charges with OpenPix (Woovi). Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create a Pix charge and get its QR code.
- Check if a charge was paid.
- Refund a Pix payment.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `appId` | text | yes | OpenPix AppID. |
| `baseUrl` | text | yes | Use the sandbox address for tests. Default: `https://api.openpix.com.br/api`. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `createCharge` (default) | Create charge | `POST /charge` |
| `getCharge` | Get charge | `GET /charge/{chargeId}` |
| `listCharges` | List charges | `GET /charge` |
| `deleteCharge` | Delete charge | `DELETE /charge/{chargeId}` |
| `refundCharge` | Refund charge | `POST /charge/{chargeId}/refund` |
| `createCustomer` | Create customer | `POST /customer` |
| `listCustomers` | List customers | `GET /customer` |
| `listTransactions` | List transactions | `GET /transaction` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `value` | text | `createCharge` (required), `refundCharge` | Value in cents, such as 1000 for R$ 10,00. |
| `correlationID` | text | `createCharge` (required), `refundCharge` (required), `createCustomer` | Your own unique ID. |
| `comment` | text | `createCharge`, `refundCharge` | Text shown to the payer. |
| `customer` | json-editor | `createCharge` | Payer, such as {"name":"Ana","taxID":"CPF or CNPJ"}. JSON. |
| `expiresIn` | text | `createCharge` | Seconds until the charge expires. |
| `additionalFields` | json-editor | `createCharge`, `listCharges`, `refundCharge`, `createCustomer`, `listCustomers`, `listTransactions` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `chargeId` | text | `getCharge` (required), `deleteCharge` (required), `refundCharge` (required) | Charge ID or correlation ID. |
| `customerName` | text | `createCustomer` (required) | Name of the customer. |
| `customerTaxId` | text | `createCustomer` | CPF or CNPJ of the customer. |
| `email` | text | `createCustomer` | Email address. |
| `phone` | text | `createCustomer` | Phone number with country code, digits only, such as 5511999999999. |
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

- `{{this.state.steps.openpixStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.openpixStep.output.data}}` — the full result
- `{{this.state.steps.openpixStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "OpenPixPlugin",
  "name": "openpixStep",
  "setting": {
    "action": "createCharge",
    "appId": "{{this.state.envData.OPENPIX_APP_ID}}",
    "baseUrl": "{{this.state.envData.OPENPIX_BASE_URL}}",
    "value": "{{this.state.steps.previous.output.data.value}}",
    "correlationID": "{{this.state.steps.previous.output.data.correlationID}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
