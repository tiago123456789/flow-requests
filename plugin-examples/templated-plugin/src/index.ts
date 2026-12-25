import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "TemplatedPlugin",
  description: "Create images, PDFs and videos from Templated.io templates.",
  aiDescription: "Create images, PDFs and videos from Templated.io templates. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.templated.io/v1",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "render",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "Templated API key.", secret: true },
    designId: { label: "Template ID", info: "ID of the template." },
    renderFormat: {
      label: "Render format",
      info: "File format.",
      kind: "select",
      options: ["jpg", "png", "webp", "pdf", "mp4"],
      default: "jpg",
    },
    layers: {
      label: "Layers (JSON)",
      info: "Changes by layer name, such as {\"title\":{\"text\":\"Hello\"}}.",
      kind: "json",
    },
    transparent: {
      label: "Transparent",
      info: "Whether the background is transparent (PNG only).",
      kind: "boolean",
    },
    webhookUrl: { label: "Webhook URL", info: "Public URL that receives event notifications." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    renderId: { label: "Render ID", info: "ID of the render." },
    renderIds: { label: "Render ids", info: "Render IDs to merge, in order.", kind: "list" },
    query: { label: "Query", info: "Search text." },
    page: { label: "Page", info: "Page number to return.", kind: "number" },
    limit: { label: "Limit", info: "Maximum number of results to return.", kind: "number" },
    newName: { label: "New name", info: "Name of the copy." },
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
    render: {
      label: "Create render",
      method: "POST",
      path: "/render",
      body: {
        template: "designId",
        format: "renderFormat",
        layers: "layers",
        transparent: "transparent",
        webhook_url: "webhookUrl",
      },
      fields: [
        "designId",
        "renderFormat",
        "layers",
        "transparent",
        "webhookUrl",
        "additionalFields",
      ],
      required: ["designId"],
    },
    getRender: {
      label: "Get render",
      method: "GET",
      path: "/render/{renderId}",
      fields: ["renderId"],
      required: ["renderId"],
    },
    mergeRenders: {
      label: "Merge renders into PDF",
      method: "POST",
      path: "/render/merge",
      body: { ids: "renderIds" },
      fields: ["renderIds", "additionalFields"],
      required: ["renderIds"],
    },
    listTemplates: {
      label: "List templates",
      method: "GET",
      path: "/templates",
      query: { query: "query", page: "page", limit: "limit" },
      fields: ["query", "page", "limit", "additionalFields"],
    },
    getTemplate: {
      label: "Get template",
      method: "GET",
      path: "/template/{designId}",
      fields: ["designId"],
      required: ["designId"],
    },
    getLayers: {
      label: "List template layers",
      method: "GET",
      path: "/template/{designId}/layers",
      fields: ["designId"],
      required: ["designId"],
    },
    listRenders: {
      label: "List renders of a template",
      method: "GET",
      path: "/template/{designId}/renders",
      fields: ["designId", "additionalFields"],
      required: ["designId"],
    },
    cloneTemplate: {
      label: "Copy template",
      method: "POST",
      path: "/template/{designId}/clone",
      body: { name: "newName" },
      fields: ["designId", "newName", "additionalFields"],
      required: ["designId"],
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

class TemplatedPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default TemplatedPlugin;
