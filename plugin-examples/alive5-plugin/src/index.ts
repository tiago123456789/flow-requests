import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "Alive5Plugin",
  description: "Send SMS messages with Alive5 and list the channels and users that can send them.",
  aiDescription: "Send SMS messages with Alive5 and list the channels and users that can send them. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.alive5.com/public/1.1",
  headers: {
    "X-A5-APIKEY": "{apiKey}",
  },
  defaultAction: "sendSms",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "Alive5 API key.", secret: true },
    fromNumber: { label: "From number", info: "Phone number of the channel, in E.164 format." },
    toNumber: {
      label: "To number",
      info: "Recipient phone number in E.164 format, such as +15551234567.",
    },
    message: { label: "Message", info: "Message text to send.", kind: "textarea" },
    channelId: { label: "Channel ID", info: "ID of the channel. List channels and users returns it." },
    userId: { label: "User ID", info: "ID of the user sending the message." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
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
    sendSms: {
      label: "Send SMS",
      method: "POST",
      path: "/conversations/sms/send",
      body: {
        phone_number_from: "fromNumber",
        phone_number_to: "toNumber",
        message: "message",
        channel_id: "channelId",
        user_id: "userId",
      },
      fields: ["fromNumber", "toNumber", "message", "channelId", "userId", "additionalFields"],
      required: ["fromNumber", "toNumber", "message", "channelId", "userId"],
    },
    listChannels: {
      label: "List channels and users",
      method: "GET",
      path: "/objects/channels-and-users/list",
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

class Alive5Plugin extends RestPlugin {
  protected readonly definition = definition;
}

export default Alive5Plugin;
