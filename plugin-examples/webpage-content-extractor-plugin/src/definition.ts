import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "WebpageContentExtractorPlugin",
  description: "Extract the readable article from a web page or HTML, without menus and ads.",
  aiDescription: "Extract the readable article from a web page or HTML, without menus and ads. Select an action, then fill in the settings that belong to it.",
  defaultAction: "fromUrl",
  connection: [],
  requiredConnection: [],
  fields: {
    url: { label: "URL", info: "Address of the page." },
    contentFormat: {
      label: "Content format",
      info: "Format of the content.",
      kind: "select",
      options: ["text", "html", "markdown"],
      default: "text",
    },
    maxLength: {
      label: "Max length",
      info: "Maximum number of characters to return.",
      kind: "number",
    },
    userAgent: { label: "User agent", info: "User agent sent when downloading the page." },
    html: { label: "HTML", info: "Page source to read.", kind: "code" },
    baseUrl: { label: "Base URL", info: "Page address used to complete relative links." },
  },
  actions: {
    fromUrl: {
      label: "Extract from URL",
      fields: ["url", "contentFormat", "maxLength", "userAgent"],
      required: ["url"],
    },
    fromHtml: {
      label: "Extract from HTML",
      fields: ["html", "baseUrl", "contentFormat", "maxLength"],
      required: ["html"],
    },
  },
};
