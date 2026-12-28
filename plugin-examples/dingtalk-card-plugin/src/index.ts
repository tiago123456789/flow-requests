import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "DingTalkCardPlugin",
  description: "Create, update and stream DingTalk interactive cards.",
  aiDescription: "Create, update and stream DingTalk interactive cards. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.dingtalk.com",
  token: {
    url: "https://api.dingtalk.com/v1.0/oauth2/accessToken",
    bodyType: "json",
    body: { appKey: "{appKey}", appSecret: "{appSecret}" },
    path: "accessToken",
    header: "x-acs-dingtalk-access-token",
    prefix: "",
  },
  defaultAction: "sendCard",
  connection: ["appKey", "appSecret"],
  requiredConnection: ["appKey", "appSecret"],
  fields: {
    appKey: { label: "App key", info: "App key (client ID) of your DingTalk app." },
    appSecret: {
      label: "App secret",
      info: "App secret (client secret) of your DingTalk app.",
      secret: true,
    },
    deliveryModel: {
      label: "Delivery settings (JSON)",
      info: "Models for the space, such as {\"imGroupOpenSpaceModel\":{},\"imGroupOpenDeliverModel\":{\"robotCode\":\"...\"}}.",
      kind: "json",
    },
    outTrackId: { label: "Card tracking ID", info: "Your own unique ID for this card." },
    cardTemplateId: { label: "Card template ID", info: "ID of the card template." },
    openSpaceId: {
      label: "Open space ID",
      info: "Where to deliver the card, such as dtv1.card//IM_GROUP.cidXXXX.",
    },
    cardParams: {
      label: "Card parameters (JSON)",
      info: "Object with the card variables. Every value must be a string.",
      kind: "json",
    },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    streamKey: { label: "Stream key", info: "Name of the card variable to stream into." },
    guid: { label: "GUID", info: "Unique ID of this update, used to ignore repeats." },
    content: { label: "Content", info: "Text to write into the card.", kind: "textarea" },
    isFull: {
      label: "Is full",
      info: "Whether the content replaces the current text.",
      kind: "boolean",
      default: "true",
    },
    isFinalize: {
      label: "Is finalize",
      info: "Whether this is the last update.",
      kind: "boolean",
      default: "false",
    },
    isError: {
      label: "Is error",
      info: "Whether to mark the stream as failed.",
      kind: "boolean",
      default: "false",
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
    sendCard: {
      label: "Create and deliver card",
      method: "POST",
      path: "/v1.0/card/instances/createAndDeliver",
      body: {
        "*": "deliveryModel",
        outTrackId: "outTrackId",
        cardTemplateId: "cardTemplateId",
        openSpaceId: "openSpaceId",
        "cardData.cardParamMap": "cardParams",
      },
      fields: [
        "deliveryModel",
        "outTrackId",
        "cardTemplateId",
        "openSpaceId",
        "cardParams",
        "additionalFields",
      ],
      required: ["deliveryModel", "outTrackId", "cardTemplateId", "openSpaceId", "cardParams"],
    },
    updateCard: {
      label: "Update card",
      method: "PUT",
      path: "/v1.0/card/instances",
      body: { outTrackId: "outTrackId", "cardData.cardParamMap": "cardParams" },
      fields: ["outTrackId", "cardParams", "additionalFields"],
      required: ["outTrackId", "cardParams"],
    },
    streamCard: {
      label: "Stream text into card",
      method: "PUT",
      path: "/v1.0/card/streaming",
      body: {
        outTrackId: "outTrackId",
        key: "streamKey",
        guid: "guid",
        content: "content",
        isFull: "isFull",
        isFinalize: "isFinalize",
        isError: "isError",
      },
      fields: [
        "outTrackId",
        "streamKey",
        "guid",
        "content",
        "isFull",
        "isFinalize",
        "isError",
        "additionalFields",
      ],
      required: ["outTrackId", "streamKey", "guid", "content"],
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

class DingTalkCardPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default DingTalkCardPlugin;
