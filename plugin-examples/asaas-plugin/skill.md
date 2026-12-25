# Skill: Asaas Plugin

**Name:** AsaasPlugin  
**Version:** 1.0.0  
**npm package:** asaas-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/asaas-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/asaas-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** AsaasPlugin

---

## Description

Manage customers, Pix, boleto and card payments, subscriptions and balance in Asaas. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Charge a customer by Pix, boleto or card.
- Create a subscription.
- Check the status of a payment or the account balance.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Asaas API key. |
| `baseUrl` | text | yes | Use https://api.asaas.com for production. Default: `https://api-sandbox.asaas.com`. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `createCustomer` | Create customer | `POST /customers` |
| `listCustomers` | List customers | `GET /customers` |
| `getCustomer` | Get customer | `GET /customers/{customerId}` |
| `updateCustomer` | Update customer | `PUT /customers/{customerId}` |
| `createPayment` (default) | Create payment | `POST /payments` |
| `getPayment` | Get payment | `GET /payments/{paymentId}` |
| `listPayments` | List payments | `GET /payments` |
| `getPixQrCode` | Get Pix QR code | `GET /payments/{paymentId}/pixQrCode` |
| `getBoletoLine` | Get boleto line | `GET /payments/{paymentId}/identificationField` |
| `refundPayment` | Refund payment | `POST /payments/{paymentId}/refund` |
| `deletePayment` | Delete payment | `DELETE /payments/{paymentId}` |
| `createSubscription` | Create subscription | `POST /subscriptions` |
| `listSubscriptions` | List subscriptions | `GET /subscriptions` |
| `cancelSubscription` | Cancel subscription | `DELETE /subscriptions/{subscriptionId}` |
| `getBalance` | Get balance | `GET /finance/balance` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `customerName` | text | `createCustomer` (required), `updateCustomer` | Name of the customer. |
| `cpfCnpj` | text | `createCustomer` (required), `listCustomers` | Tax ID of the customer. |
| `email` | text | `createCustomer`, `listCustomers`, `updateCustomer` | Email address. |
| `phone` | text | `createCustomer`, `updateCustomer` | Phone number with country code, digits only, such as 5511999999999. |
| `externalReference` | text | `createCustomer`, `createPayment`, `listPayments`, `createSubscription` | Your own ID. |
| `additionalFields` | json-editor | `createCustomer`, `listCustomers`, `updateCustomer`, `createPayment`, `listPayments`, `refundPayment`, `createSubscription`, `listSubscriptions` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `limit` | text | `listCustomers`, `listPayments`, `listSubscriptions` | Maximum number of results to return. |
| `offset` | text | `listCustomers`, `listPayments`, `listSubscriptions` | Number of results to skip. |
| `customerId` | text | `getCustomer` (required), `updateCustomer` (required), `createPayment` (required), `listPayments`, `createSubscription` (required), `listSubscriptions` | Customer ID, starting with cus_. |
| `billingType` | select | `createPayment` (required), `createSubscription` (required) | Payment method. One of `PIX`, `BOLETO`, `CREDIT_CARD`, `UNDEFINED`. Default: `PIX`. |
| `value` | text | `createPayment` (required), `refundPayment`, `createSubscription` (required) | Value in reais, such as 10.50. |
| `dueDate` | text | `createPayment` (required) | Due date, as YYYY-MM-DD. |
| `paymentDescription` | text | `createPayment`, `refundPayment`, `createSubscription` | Description shown to the customer. |
| `paymentId` | text | `getPayment` (required), `getPixQrCode` (required), `getBoletoLine` (required), `refundPayment` (required), `deletePayment` (required) | Payment ID, starting with pay_. |
| `paymentStatus` | text | `listPayments` | Only payments with this status, such as PENDING or RECEIVED. |
| `nextDueDate` | text | `createSubscription` (required) | First due date, as YYYY-MM-DD. |
| `cycle` | select | `createSubscription` (required) | How often to charge. One of `WEEKLY`, `BIWEEKLY`, `MONTHLY`, `QUARTERLY`, `SEMIANNUALLY`, `YEARLY`. Default: `MONTHLY`. |
| `subscriptionId` | text | `cancelSubscription` (required) | Subscription ID, starting with sub_. |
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

- `{{this.state.steps.asaasStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.asaasStep.output.data}}` — the full result
- `{{this.state.steps.asaasStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "AsaasPlugin",
  "name": "asaasStep",
  "setting": {
    "action": "createPayment",
    "apiKey": "{{this.state.envData.ASAAS_API_KEY}}",
    "baseUrl": "{{this.state.envData.ASAAS_BASE_URL}}",
    "customerId": "{{this.state.steps.previous.output.data.customerId}}",
    "billingType": "PIX",
    "value": "{{this.state.steps.previous.output.data.value}}",
    "dueDate": "{{this.state.steps.previous.output.data.dueDate}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- The default API URL is the Asaas sandbox. Change it to `https://api.asaas.com` to charge real customers.
