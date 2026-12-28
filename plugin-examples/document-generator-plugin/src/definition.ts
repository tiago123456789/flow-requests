import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "DocumentGeneratorPlugin",
  description: "Fill in Handlebars templates to create emails, HTML pages or any text.",
  aiDescription: "Fill in Handlebars templates to create emails, HTML pages or any text. Select an action, then fill in the settings that belong to it.",
  defaultAction: "render",
  connection: [],
  requiredConnection: [],
  fields: {
    template: {
      label: "Template",
      info: "Handlebars template, such as Hello {{name}}.",
      kind: "code",
    },
    data: {
      label: "Data (JSON)",
      info: "Values for the template: an object, or an array for one document per item.",
      kind: "json",
      default: "{}",
    },
    escapeHtml: {
      label: "Escape HTML",
      info: "Whether to escape HTML in values. Turn off for plain text.",
      kind: "boolean",
      default: "true",
    },
    templateUrl: { label: "Template URL", info: "Address of the template." },
    items: {
      label: "Items (JSON)",
      info: "JSON array, available in the template as items.",
      kind: "json",
    },
  },
  actions: {
    render: {
      label: "Fill in template",
      fields: ["template", "data", "escapeHtml"],
      required: ["template"],
    },
    renderFromUrl: {
      label: "Fill in template from URL",
      fields: ["templateUrl", "data", "escapeHtml"],
      required: ["templateUrl"],
    },
    renderList: {
      label: "Create one document from many items",
      fields: ["template", "items", "escapeHtml"],
      required: ["template", "items"],
    },
  },
};
