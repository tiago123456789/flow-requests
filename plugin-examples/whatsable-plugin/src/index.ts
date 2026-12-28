import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "WhatsAblePlugin",
  description: "Send WhatsApp messages with the WhatsAble products: Notifier, Notifyer and WhatsAble.",
  aiDescription: "Send WhatsApp messages with the WhatsAble products: Notifier, Notifyer and WhatsAble. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.insightssystem.com/api:gncnl2D6",
  headers: {
    Authorization: "{apiKey}",
  },
  failures: [{
  path: "success",
  equals: false,
}],
  defaultAction: "sendNotifier",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: {
      label: "API key",
      info: "API key of the WhatsAble product you are using.",
      secret: true,
    },
    phone: {
      label: "Phone",
      info: "Phone number with country code, digits only, such as 5511999999999.",
    },
    message: { label: "Message", info: "Message text to send.", kind: "textarea" },
    attachmentUrl: { label: "Attachment URL", info: "Optional public URL of a file to attach." },
    fileName: { label: "File name", info: "File name including the extension." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    templateId: { label: "Template ID", info: "ID of the template." },
    templateVariables: { label: "Variables (JSON)", info: "Template variables object.", kind: "json" },
    note: { label: "Note", info: "Note saved on the contact." },
    labels: { label: "Labels", info: "Labels for the contact.", kind: "list" },
    groupId: { label: "Group ID", info: "ID of the group." },
    groupSession: { label: "Group session", info: "Session ID of the group." },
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
    sendNotifier: {
      label: "Send message (Notifier)",
      method: "POST",
      path: "/n8n/send-message",
      body: {
        phone: "phone",
        text: "message",
        attachment: "attachmentUrl",
        filename: "fileName",
      },
      fields: ["phone", "message", "attachmentUrl", "fileName", "additionalFields"],
      required: ["phone", "message"],
    },
    sendWhatsable: {
      label: "Send message (WhatsAble)",
      method: "POST",
      path: "/whatsable-send-message",
      body: { to: "phone", text: "message", attachment: "attachmentUrl", filename: "fileName" },
      fields: ["phone", "message", "attachmentUrl", "fileName", "additionalFields"],
      required: ["phone", "message"],
    },
    sendTemplate: {
      label: "Send template (Notifyer)",
      method: "POST",
      path: "/n8n/messages/send",
      baseUrl: "https://api.insightssystem.com/api:ErOQ8pSj",
      body: {
        phone_number: "phone",
        templateId: "templateId",
        variables: "templateVariables",
        note: "note",
        labels: "labels",
      },
      fields: ["phone", "templateId", "templateVariables", "note", "labels", "additionalFields"],
      required: ["phone", "templateId"],
    },
    listTemplates: {
      label: "List templates (Notifyer)",
      method: "GET",
      path: "/n8n-templates",
      baseUrl: "https://api.insightssystem.com/api:ErOQ8pSj",
      fields: ["additionalFields"],
    },
    updateContact: {
      label: "Update contact (Notifyer)",
      method: "PUT",
      path: "/n8n/recipient/details/update",
      baseUrl: "https://api.insightssystem.com/api:ErOQ8pSj",
      body: { phone_number: "phone", note: "note", labels: "labels" },
      fields: ["phone", "note", "labels", "additionalFields"],
      required: ["phone"],
    },
    sendToGroup: {
      label: "Send message to group (WhatsAble)",
      method: "POST",
      path: "/api/whatsapp/messages/v2.0.0/group-send",
      baseUrl: "https://dashboard.whatsable.app",
      body: { groupId: "groupId", message: "message", session: "groupSession" },
      fields: ["groupId", "message", "groupSession", "additionalFields"],
      required: ["groupId", "message", "groupSession"],
    },
    listGroups: {
      label: "List groups (WhatsAble)",
      method: "GET",
      path: "/api/groups/automation/groups",
      baseUrl: "https://dashboard.whatsable.app",
      fields: ["additionalFields"],
    },
    checkApiKey: {
      label: "Check API key",
      method: "GET",
      path: "/check-api-key-across-projects",
      fields: [],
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

class WhatsAblePlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default WhatsAblePlugin;
