import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "ToonPlugin",
  description: "Convert JSON to TOON and back to use fewer tokens in AI prompts.",
  aiDescription: "Convert JSON to TOON and back to use fewer tokens in AI prompts. Select an action, then fill in the settings that belong to it.",
  defaultAction: "jsonToToon",
  connection: [],
  requiredConnection: [],
  fields: {
    json: { label: "JSON", info: "JSON to convert.", kind: "json" },
    delimiter: {
      label: "Delimiter",
      info: "Character between values.",
      kind: "select",
      options: ["comma", "tab", "pipe"],
      default: "comma",
    },
    indent: { label: "Indent", info: "Spaces per level.", kind: "number", default: "2" },
    keyFolding: {
      label: "Key folding",
      info: "Whether to join nested single keys, such as a.b.c.",
      kind: "select",
      options: ["off", "safe"],
      default: "off",
    },
    toon: { label: "TOON", info: "TOON text to convert.", kind: "textarea" },
    expandPaths: {
      label: "Expand paths",
      info: "Whether to split keys such as a.b.c into objects.",
      kind: "select",
      options: ["off", "safe"],
      default: "off",
    },
    strict: {
      label: "Strict",
      info: "Whether to reject text with wrong counts or indentation.",
      kind: "boolean",
      default: "true",
    },
  },
  actions: {
    jsonToToon: {
      label: "JSON to TOON",
      fields: ["json", "delimiter", "indent", "keyFolding"],
      required: ["json"],
    },
    toonToJson: {
      label: "TOON to JSON",
      fields: ["toon", "indent", "expandPaths", "strict"],
      required: ["toon"],
    },
  },
};
