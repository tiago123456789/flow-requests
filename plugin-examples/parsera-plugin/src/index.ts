import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "ParseraPlugin",
  description: "Extract structured data from web pages, HTML or text with Parsera.",
  aiDescription: "Extract structured data from web pages, HTML or text with Parsera. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.parsera.org/v1",
  headers: {
    "X-API-KEY": "{apiKey}",
  },
  defaultAction: "extract",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "Parsera API key.", secret: true },
    url: { label: "URL", info: "Page address, starting with https://." },
    attributes: {
      label: "Attributes (JSON)",
      info: "Fields to extract, such as {\"title\":\"Article title\"}.",
      kind: "json",
    },
    prompt: { label: "Prompt", info: "Prompt or instruction.", kind: "textarea" },
    proxyCountry: { label: "Proxy country", info: "Proxy country name, such as UnitedStates." },
    cookies: { label: "Cookies (JSON)", info: "JSON array of cookies to use.", kind: "json" },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    content: { label: "Content", info: "HTML or text to parse.", kind: "textarea" },
    agentTaskId: { label: "Agent task ID", info: "ID of the extraction task." },
    scraperId: { label: "Scraper ID", info: "ID of the saved scraper." },
    runId: { label: "Run ID", info: "ID of the scraper run." },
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
    extract: {
      label: "Extract data from URL",
      method: "POST",
      path: "/extract",
      body: {
        url: "url",
        attributes: "attributes",
        prompt: "prompt",
        proxy_country: "proxyCountry",
        cookies: "cookies",
      },
      fields: ["url", "attributes", "prompt", "proxyCountry", "cookies", "additionalFields"],
      required: ["url"],
    },
    parse: {
      label: "Extract data from HTML or text",
      method: "POST",
      path: "/parse",
      body: { content: "content", attributes: "attributes", prompt: "prompt" },
      fields: ["content", "attributes", "prompt", "additionalFields"],
      required: ["content"],
    },
    extractMarkdown: {
      label: "Get page as Markdown",
      method: "POST",
      path: "/extract_markdown",
      body: { url: "url", proxy_country: "proxyCountry" },
      fields: ["url", "proxyCountry", "additionalFields"],
      required: ["url"],
    },
    startAgentExtract: {
      label: "Start agent extraction",
      method: "POST",
      path: "/agent/extract",
      body: { url: "url", prompt: "prompt", attributes: "attributes" },
      fields: ["url", "prompt", "attributes", "additionalFields"],
      required: ["url"],
    },
    getAgentExtract: {
      label: "Get agent extraction result",
      method: "GET",
      path: "/agent/extract/{agentTaskId}",
      fields: ["agentTaskId"],
      required: ["agentTaskId"],
    },
    listScrapers: { label: "List saved scrapers", method: "GET", path: "/scrapers", fields: [] },
    runScraper: {
      label: "Run saved scraper",
      method: "POST",
      path: "/scrapers/run_async",
      body: { template_id: "scraperId", url: "url" },
      fields: ["scraperId", "url", "additionalFields"],
      required: ["scraperId"],
    },
    getScraperRun: {
      label: "Get saved scraper result",
      method: "GET",
      path: "/scrapers/run_async/{runId}",
      fields: ["runId"],
      required: ["runId"],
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

class ParseraPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default ParseraPlugin;
