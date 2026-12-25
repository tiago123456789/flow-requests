import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "GoogleDocsMarkdownPlugin",
  description: "Create, replace, fill in and export Google Docs from Markdown.",
  aiDescription: "Create, replace, fill in and export Google Docs from Markdown. Select an action, then fill in the settings that belong to it.",
  defaultAction: "createDocument",
  connection: ["accessToken", "clientId", "clientSecret", "refreshToken"],
  requiredConnection: [],
  fields: {
    accessToken: {
      label: "Access token",
      info: "Google OAuth access token with access to Drive and Docs.",
      secret: true,
    },
    clientId: { label: "Client ID", info: "OAuth client ID, used with a refresh token." },
    clientSecret: {
      label: "Client secret",
      info: "OAuth client secret, used with a refresh token.",
      secret: true,
    },
    refreshToken: {
      label: "Refresh token",
      info: "Refresh token that renews the access automatically.",
      secret: true,
    },
    documentTitle: { label: "Document title", info: "Title of the new document." },
    markdown: { label: "Markdown", info: "Markdown content.", kind: "textarea" },
    folderId: { label: "Folder ID", info: "ID of the Drive folder. Empty saves it in My Drive." },
    documentId: { label: "Document ID", info: "ID of the document, from its URL." },
    appendedText: { label: "Appended text", info: "Plain text to add at the end.", kind: "textarea" },
    templateDocumentId: { label: "Template document ID", info: "ID of the document to copy." },
    replacements: {
      label: "Values (JSON)",
      info: "Texts to replace, such as {\"[[name]]\":\"Ana\"}.",
      kind: "json",
    },
    exportFormat: {
      label: "Export format",
      info: "File format.",
      kind: "select",
      options: ["pdf", "docx", "odt", "markdown", "html", "txt"],
      default: "pdf",
    },
  },
  actions: {
    createDocument: {
      label: "Create document",
      fields: ["documentTitle", "markdown", "folderId"],
      required: ["documentTitle", "markdown"],
    },
    replaceDocument: {
      label: "Replace document content",
      fields: ["documentId", "markdown"],
      required: ["documentId", "markdown"],
    },
    appendText: {
      label: "Add text at the end",
      fields: ["documentId", "appendedText"],
      required: ["documentId", "appendedText"],
    },
    createFromTemplate: {
      label: "Create from template",
      fields: ["templateDocumentId", "documentTitle", "replacements", "folderId"],
      required: ["templateDocumentId", "documentTitle", "replacements"],
    },
    exportDocument: {
      label: "Export document",
      fields: ["documentId", "exportFormat"],
      required: ["documentId"],
    },
    testConnection: { label: "Test connection", fields: [] },
  },
};
