import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "PdfKitPlugin",
  description: "Create PDFs from images or text with PDFKit, without an external service.",
  aiDescription: "Create PDFs from images or text with PDFKit, without an external service. Select an action, then fill in the settings that belong to it.",
  defaultAction: "imagesToPdf",
  connection: [],
  requiredConnection: [],
  fields: {
    images: {
      label: "Images (JSON)",
      info: "JSON array of image URLs or Base64 data URLs, PNG or JPEG.",
      kind: "json",
    },
    pageSize: {
      label: "Page size",
      info: "Page size. Image uses the size of each image.",
      kind: "select",
      options: ["image", "A4", "LETTER", "LEGAL"],
      default: "image",
    },
    margin: { label: "Margin", info: "Margin in points.", kind: "number", default: "0" },
    fileName: { label: "File name", info: "Name of the PDF.", default: "document.pdf" },
    text: { label: "Text", info: "Text of the document.", kind: "textarea" },
    heading: { label: "Heading", info: "Title at the top of the first page." },
    textPageSize: {
      label: "Text page size",
      info: "Paper size.",
      kind: "select",
      options: ["A4", "LETTER", "LEGAL"],
      default: "A4",
    },
    textMargin: { label: "Text margin", info: "Margin in points.", kind: "number", default: "50" },
    fontSize: { label: "Font size", info: "Font size in points.", kind: "number", default: "12" },
  },
  actions: {
    imagesToPdf: {
      label: "Images to PDF",
      fields: ["images", "pageSize", "margin", "fileName"],
      required: ["images"],
    },
    textToPdf: {
      label: "Text to PDF",
      fields: ["text", "heading", "textPageSize", "textMargin", "fontSize", "fileName"],
      required: ["text"],
    },
  },
};
