import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "PhoneNumberPlugin",
  description: "Parse, validate and format international phone numbers.",
  aiDescription: "Parse, validate and format international phone numbers. Select an action, then fill in the settings that belong to it.",
  defaultAction: "parse",
  connection: [],
  requiredConnection: [],
  fields: {
    phoneNumber: { label: "Phone number", info: "Phone number in any format." },
    defaultCountry: {
      label: "Default country",
      info: "Two-letter country used when the number has no country code, such as BR.",
    },
    phoneNumbers: { label: "Phone numbers (JSON)", info: "JSON array of phone numbers.", kind: "json" },
    onlyValid: {
      label: "Only valid",
      info: "Whether to leave out invalid numbers.",
      kind: "boolean",
      default: "false",
    },
    text: { label: "Text", info: "Text content.", kind: "textarea" },
  },
  actions: {
    parse: {
      label: "Parse number",
      fields: ["phoneNumber", "defaultCountry"],
      required: ["phoneNumber"],
    },
    parseList: {
      label: "Parse list of numbers",
      fields: ["phoneNumbers", "defaultCountry", "onlyValid"],
      required: ["phoneNumbers"],
    },
    findInText: {
      label: "Find numbers in text",
      fields: ["text", "defaultCountry"],
      required: ["text"],
    },
  },
};
