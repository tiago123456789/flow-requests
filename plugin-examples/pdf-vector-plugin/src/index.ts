import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "PdfVectorPlugin",
  description: "Parse documents, extract structured data and search academic papers with PDF Vector.",
  aiDescription: "Parse documents, extract structured data and search academic papers with PDF Vector. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://{domain}/api",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "parse",
  connection: ["apiKey", "domain"],
  requiredConnection: ["apiKey", "domain"],
  fields: {
    apiKey: { label: "API key", info: "PDF Vector API key.", secret: true },
    domain: {
      label: "Domain",
      info: "API domain of your region.",
      default: "global.pdfvector.com",
    },
    documentType: {
      label: "Document type",
      info: "Kind of document.",
      kind: "select",
      options: ["document", "invoice", "identity", "bankStatement"],
      default: "document",
    },
    url: { label: "URL", info: "Public address of the document." },
    parserModel: {
      label: "Parser model",
      info: "Processing model.",
      kind: "select",
      options: ["auto", "nano", "mini", "pro", "max"],
      default: "auto",
    },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    question: { label: "Question", info: "Question about the document.", kind: "textarea" },
    extractPrompt: { label: "Extract prompt", info: "What to extract.", kind: "textarea" },
    schema: { label: "Schema (JSON)", info: "JSON Schema of the data to return.", kind: "json" },
    query: { label: "Query", info: "Search text." },
    providers: {
      label: "Providers",
      info: "Databases to search, such as semantic-scholar or arxiv.",
      kind: "list",
      default: "semantic-scholar",
    },
    limit: { label: "Limit", info: "Maximum number of results to return.", kind: "number" },
    offset: { label: "Offset", info: "Number of results to skip.", kind: "number" },
    paperIds: { label: "Paper ids", info: "DOIs, PubMed IDs or other paper IDs.", kind: "list" },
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
    parse: {
      label: "Parse document",
      method: "POST",
      path: "/{documentType}/parse",
      body: { url: "url", model: "parserModel" },
      fields: ["documentType", "url", "parserModel", "additionalFields"],
      required: ["documentType", "url"],
    },
    ask: {
      label: "Ask about document",
      method: "POST",
      path: "/{documentType}/ask",
      body: { url: "url", question: "question", model: "parserModel" },
      fields: ["documentType", "url", "question", "parserModel", "additionalFields"],
      required: ["documentType", "url", "question"],
    },
    extract: {
      label: "Extract structured data",
      method: "POST",
      path: "/{documentType}/extract",
      body: { url: "url", prompt: "extractPrompt", schema: "schema", model: "parserModel" },
      fields: ["documentType", "url", "extractPrompt", "schema", "parserModel", "additionalFields"],
      required: ["documentType", "url", "extractPrompt", "schema"],
    },
    searchPapers: {
      label: "Search papers",
      method: "POST",
      path: "/academic/search",
      body: { query: "query", providers: "providers", limit: "limit", offset: "offset" },
      fields: ["query", "providers", "limit", "offset", "additionalFields"],
      required: ["query"],
    },
    fetchPapers: {
      label: "Get papers by ID",
      method: "POST",
      path: "/academic/fetch",
      body: { ids: "paperIds" },
      fields: ["paperIds", "additionalFields"],
      required: ["paperIds"],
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

class PdfVectorPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default PdfVectorPlugin;
