import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "DocumentConverterPlugin",
  description: "Convert Word, Excel, PowerPoint, PDF, OpenDocument, CSV, HTML and XML files to Markdown, text or JSON.",
  aiDescription: "Convert Word, Excel, PowerPoint, PDF, OpenDocument, CSV, HTML and XML files to Markdown, text or JSON. Select an action, then fill in the settings that belong to it.",
  defaultAction: "toMarkdown",
  connection: [],
  requiredConnection: [],
  fields: {
    file: { label: "File", info: "File to convert.", kind: "file" },
    fileType: {
      label: "File type",
      info: "Type of file. Auto detects it from the content and name.",
      kind: "select",
      options: [
        "auto",
        "docx",
        "xlsx",
        "pptx",
        "odt",
        "ods",
        "odp",
        "pdf",
        "csv",
        "html",
        "xml",
        "json",
        "txt",
      ],
      default: "auto",
    },
    maxLength: {
      label: "Max length",
      info: "Maximum number of characters to return.",
      kind: "number",
    },
    headerRow: {
      label: "Header row",
      info: "Whether the first row has the column names.",
      kind: "boolean",
      default: "true",
    },
    sheet: { label: "Sheet", info: "Name of the Excel sheet. Empty reads the first one." },
  },
  actions: {
    toMarkdown: {
      label: "Convert to Markdown",
      fields: ["file", "fileType", "maxLength"],
      required: ["file"],
    },
    toText: {
      label: "Convert to text",
      fields: ["file", "fileType", "maxLength"],
      required: ["file"],
    },
    toJson: {
      label: "Convert to JSON",
      fields: ["file", "fileType", "headerRow", "sheet"],
      required: ["file"],
    },
  },
};
