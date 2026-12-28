import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "TesseractOcrPlugin",
  description: "Read text from images with Tesseract, without an external OCR service.",
  aiDescription: "Read text from images with Tesseract, without an external OCR service. Select an action, then fill in the settings that belong to it.",
  defaultAction: "readText",
  connection: [],
  requiredConnection: [],
  fields: {
    image: { label: "Image", info: "Image file: PNG, JPEG, WebP, BMP or GIF.", kind: "file" },
    language: {
      label: "Language",
      info: "Tesseract language codes, such as eng or eng+por.",
      default: "eng",
    },
    pageSegMode: {
      label: "Page seg mode",
      info: "How the text is laid out: 3 automatic, 6 one block, 7 one line, 11 sparse text.",
      kind: "number",
      default: "3",
    },
    whitelist: { label: "Whitelist", info: "Only recognize these characters." },
    area: {
      label: "Area (JSON)",
      info: "Part of the image, such as {\"left\":0,\"top\":0,\"width\":200,\"height\":50}.",
      kind: "json",
    },
    granularity: {
      label: "Granularity",
      info: "Size of the returned parts.",
      kind: "select",
      options: ["words", "lines", "paragraphs", "symbols"],
      default: "words",
    },
    minConfidence: {
      label: "Min confidence",
      info: "Leave out parts below this confidence, from 0 to 100.",
      kind: "number",
      default: "0",
    },
  },
  actions: {
    readText: {
      label: "Read text",
      fields: ["image", "language", "pageSegMode", "whitelist", "area"],
      required: ["image"],
    },
    findBoxes: {
      label: "Read text with positions",
      fields: [
        "image",
        "language",
        "granularity",
        "minConfidence",
        "pageSegMode",
        "whitelist",
        "area",
      ],
      required: ["image"],
    },
  },
};
