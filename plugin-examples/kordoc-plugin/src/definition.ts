import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "KorDocPlugin",
  description: "Convert Korean HWP and HWPX documents, and PDF, Excel or Word files, to Markdown or structured blocks.",
  aiDescription: "Convert Korean HWP and HWPX documents, and PDF, Excel or Word files, to Markdown or structured blocks. Select an action, then fill in the settings that belong to it.",
  defaultAction: "toMarkdown",
  connection: [],
  requiredConnection: [],
  fields: {
    file: { label: "File", info: "HWP, HWPX, HWPML, PDF, XLS, XLSX or DOCX file.", kind: "file" },
  },
  actions: {
    toMarkdown: { label: "Convert to Markdown", fields: ["file"], required: ["file"] },
    toBlocks: { label: "Convert to structured blocks", fields: ["file"], required: ["file"] },
  },
};
