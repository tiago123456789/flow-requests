import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "WorkBuddyPlugin",
  description: "Manage jobs, customers, quotes and invoices in WorkBuddy field service software.",
  aiDescription: "Manage jobs, customers, quotes and invoices in WorkBuddy field service software. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "{baseUrl}/api/v2/public",
  token: {
    url: "{baseUrl}/api/oauth2/token",
    bodyType: "form",
    body: {
      grant_type: "client_credentials",
      client_id: "{clientId}",
      client_secret: "{clientSecret}",
      scope: "*",
    },
    path: "access_token",
    header: "Authorization",
    prefix: "Bearer ",
  },
  defaultAction: "searchJobs",
  connection: ["baseUrl", "clientId", "clientSecret"],
  requiredConnection: ["baseUrl", "clientId", "clientSecret"],
  fields: {
    baseUrl: {
      label: "Base URL",
      info: "WorkBuddy address, such as https://yourcompany.workbuddy.com.",
    },
    clientId: { label: "Client ID", info: "OAuth client ID." },
    clientSecret: { label: "Client secret", info: "OAuth client secret.", secret: true },
    searchText: { label: "Search text", info: "Text to search for." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    jobIdentifier: { label: "Job identifier", info: "Job ID, job number or external ID." },
    job: { label: "Job (JSON)", info: "Job fields, as defined by WorkBuddy.", kind: "json" },
    jobId: { label: "Job ID", info: "ID of the job." },
    statusId: { label: "Status ID", info: "ID of the new status." },
    customerId: { label: "Customer ID", info: "ID of the customer." },
    customer: {
      label: "Customer (JSON)",
      info: "Customer fields, as defined by WorkBuddy.",
      kind: "json",
    },
    quoteId: { label: "Quote ID", info: "ID of the quote." },
    invoiceId: { label: "Invoice ID", info: "ID of the invoice." },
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
    searchJobs: {
      label: "Search jobs",
      method: "POST",
      path: "/jobs/search",
      body: { search: "searchText" },
      fields: ["searchText", "additionalFields"],
    },
    getJob: {
      label: "Get job",
      method: "GET",
      path: "/jobs/{jobIdentifier}",
      fields: ["jobIdentifier"],
      required: ["jobIdentifier"],
    },
    createJob: {
      label: "Create job",
      method: "POST",
      path: "/jobs",
      body: { "*": "job" },
      fields: ["job"],
      required: ["job"],
    },
    updateJob: {
      label: "Update job",
      method: "PATCH",
      path: "/jobs/{jobId}",
      body: { "*": "job" },
      fields: ["jobId", "job"],
      required: ["jobId", "job"],
    },
    updateJobStatus: {
      label: "Update job status",
      method: "PATCH",
      path: "/jobs/{jobId}/status",
      body: { statusId: "statusId" },
      fields: ["jobId", "statusId", "additionalFields"],
      required: ["jobId", "statusId"],
    },
    getJobStages: {
      label: "List job stages",
      method: "GET",
      path: "/jobs/{jobId}/stages",
      fields: ["jobId"],
      required: ["jobId"],
    },
    deleteJob: {
      label: "Delete job",
      method: "DELETE",
      path: "/jobs/{jobId}",
      fields: ["jobId"],
      required: ["jobId"],
    },
    getCustomer: {
      label: "Get customer",
      method: "GET",
      path: "/customers/{customerId}",
      fields: ["customerId"],
      required: ["customerId"],
    },
    createCustomer: {
      label: "Create customer",
      method: "POST",
      path: "/customers",
      body: { "*": "customer" },
      fields: ["customer"],
      required: ["customer"],
    },
    getQuote: {
      label: "Get quote",
      method: "GET",
      path: "/quotes/{quoteId}",
      fields: ["quoteId"],
      required: ["quoteId"],
    },
    getInvoice: {
      label: "Get invoice",
      method: "GET",
      path: "/invoices/{invoiceId}",
      fields: ["invoiceId"],
      required: ["invoiceId"],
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

class WorkBuddyPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default WorkBuddyPlugin;
