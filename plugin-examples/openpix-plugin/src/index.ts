import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "OpenPixPlugin",
  description: "Create, read and refund Pix charges with OpenPix (Woovi).",
  aiDescription: "Create, read and refund Pix charges with OpenPix (Woovi). Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "{baseUrl}/v1",
  headers: {
    Authorization: "{appId}",
  },
  failures: [{
  path: "error",
}],
  defaultAction: "createCharge",
  connection: ["appId", "baseUrl"],
  requiredConnection: ["appId", "baseUrl"],
  fields: {
    appId: { label: "App ID", info: "OpenPix AppID.", secret: true },
    baseUrl: {
      label: "API URL",
      info: "Use the sandbox address for tests.",
      default: "https://api.openpix.com.br/api",
    },
    value: { label: "Value", info: "Value in cents, such as 1000 for R$ 10,00.", kind: "number" },
    correlationID: { label: "Correlation ID", info: "Your own unique ID." },
    comment: { label: "Comment", info: "Text shown to the payer." },
    customer: {
      label: "Customer (JSON)",
      info: "Payer, such as {\"name\":\"Ana\",\"taxID\":\"CPF or CNPJ\"}.",
      kind: "json",
    },
    expiresIn: { label: "Expires in", info: "Seconds until the charge expires.", kind: "number" },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    chargeId: { label: "Charge ID", info: "Charge ID or correlation ID." },
    customerName: { label: "Customer name", info: "Name of the customer." },
    customerTaxId: { label: "Customer tax ID", info: "CPF or CNPJ of the customer." },
    email: { label: "Email", info: "Email address." },
    phone: {
      label: "Phone",
      info: "Phone number with country code, digits only, such as 5511999999999.",
    },
    requestMethod: {
      label: "Request method",
      info: "HTTP method for the custom request.",
      kind: "select",
      options: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      default: "GET",
    },
    requestPath: {
      label: "Request path",
      info: "Path on the service, starting with a slash, such as /v1/items.",
    },
    requestQuery: {
      label: "Query (JSON)",
      info: "Optional JSON object of query parameters.",
      kind: "json",
    },
    requestBody: {
      label: "Body (JSON)",
      info: "Optional JSON body. Ignored for GET requests.",
      kind: "json",
    },
  },
  actions: {
    createCharge: {
      label: "Create charge",
      method: "POST",
      path: "/charge",
      body: {
        value: "value",
        correlationID: "correlationID",
        comment: "comment",
        customer: "customer",
        expiresIn: "expiresIn",
      },
      fields: ["value", "correlationID", "comment", "customer", "expiresIn", "additionalFields"],
      required: ["value", "correlationID"],
    },
    getCharge: {
      label: "Get charge",
      method: "GET",
      path: "/charge/{chargeId}",
      fields: ["chargeId"],
      required: ["chargeId"],
    },
    listCharges: { label: "List charges", method: "GET", path: "/charge", fields: ["additionalFields"] },
    deleteCharge: {
      label: "Delete charge",
      method: "DELETE",
      path: "/charge/{chargeId}",
      fields: ["chargeId"],
      required: ["chargeId"],
    },
    refundCharge: {
      label: "Refund charge",
      method: "POST",
      path: "/charge/{chargeId}/refund",
      body: { correlationID: "correlationID", value: "value", comment: "comment" },
      fields: ["chargeId", "correlationID", "value", "comment", "additionalFields"],
      required: ["chargeId", "correlationID"],
    },
    createCustomer: {
      label: "Create customer",
      method: "POST",
      path: "/customer",
      body: {
        name: "customerName",
        taxID: "customerTaxId",
        email: "email",
        phone: "phone",
        correlationID: "correlationID",
      },
      fields: [
        "customerName",
        "customerTaxId",
        "email",
        "phone",
        "correlationID",
        "additionalFields",
      ],
      required: ["customerName"],
    },
    listCustomers: {
      label: "List customers",
      method: "GET",
      path: "/customer",
      fields: ["additionalFields"],
    },
    listTransactions: {
      label: "List transactions",
      method: "GET",
      path: "/transaction",
      fields: ["additionalFields"],
    },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class OpenPixPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default OpenPixPlugin;
