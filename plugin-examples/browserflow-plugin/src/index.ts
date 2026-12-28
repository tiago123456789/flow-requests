import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "BrowserflowPlugin",
  description: "Automate LinkedIn profile lookups, invites and messages with Browserflow.",
  aiDescription: "Automate LinkedIn profile lookups, invites and messages with Browserflow. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://app.browserflow.io/api",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "getProfile",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "Browserflow API key.", secret: true },
    linkedinUrl: { label: "LinkedIn URL", info: "Profile or page URL." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    inviteMessage: { label: "Invite message", info: "Note to include with the invite.", kind: "textarea" },
    message: { label: "Message", info: "Message text to send.", kind: "textarea" },
    nrOfMessages: { label: "Nr of messages", info: "Number of messages to return.", kind: "number" },
    limit: { label: "Limit", info: "Maximum number of results to return.", kind: "number" },
    offset: { label: "Offset", info: "Number of results to skip.", kind: "number" },
    filter: {
      label: "Filter",
      info: "Order or filter of the connections, as accepted by Browserflow.",
    },
    category: { label: "Category", info: "Kind of search, such as person or company." },
    searchTerm: { label: "Search term", info: "Text to search for." },
    searchUrl: {
      label: "Search URL",
      info: "LinkedIn search results URL, used instead of a search term.",
    },
    startPage: { label: "Start page", info: "First results page.", kind: "number" },
    postUrl: { label: "Post URL", info: "URL of the LinkedIn post." },
    addComments: {
      label: "Add comments",
      info: "Whether to include the comment text.",
      kind: "boolean",
    },
    commentsOffset: { label: "Comments offset", info: "Comments to skip.", kind: "number" },
    commentsLimit: { label: "Comments limit", info: "Maximum number of comments.", kind: "number" },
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
    getProfile: {
      label: "Get profile data",
      method: "POST",
      path: "/linkedin-profile-data",
      body: { linkedinUrl: "linkedinUrl" },
      fields: ["linkedinUrl", "additionalFields"],
      required: ["linkedinUrl"],
    },
    checkConnection: {
      label: "Check connection status",
      method: "POST",
      path: "/linkedin-check-connection-status",
      body: { linkedinUrl: "linkedinUrl" },
      fields: ["linkedinUrl", "additionalFields"],
      required: ["linkedinUrl"],
    },
    sendInvite: {
      label: "Send connection invite",
      method: "POST",
      path: "/linkedin-connection-invite",
      body: { linkedinUrl: "linkedinUrl", message: "inviteMessage" },
      fields: ["linkedinUrl", "inviteMessage", "additionalFields"],
      required: ["linkedinUrl"],
    },
    sendMessage: {
      label: "Send message",
      method: "POST",
      path: "/linkedin-send-message",
      body: { linkedinUrl: "linkedinUrl", message: "message" },
      fields: ["linkedinUrl", "message", "additionalFields"],
      required: ["linkedinUrl", "message"],
    },
    getChatHistory: {
      label: "Get chat history",
      method: "POST",
      path: "/linkedin-get-chat-history",
      body: { linkedinUrl: "linkedinUrl", nrOfMessages: "nrOfMessages" },
      fields: ["linkedinUrl", "nrOfMessages", "additionalFields"],
      required: ["linkedinUrl"],
    },
    listConnections: {
      label: "List connections",
      method: "POST",
      path: "/linkedin-list-connections",
      body: { limit: "limit", offset: "offset", filter: "filter" },
      fields: ["limit", "offset", "filter", "additionalFields"],
    },
    scrapeSearch: {
      label: "Collect profiles from a search",
      method: "POST",
      path: "/linkedin-scrape-profiles-from-search",
      body: {
        category: "category",
        searchTerm: "searchTerm",
        searchUrl: "searchUrl",
        startPage: "startPage",
      },
      fields: ["category", "searchTerm", "searchUrl", "startPage", "additionalFields"],
    },
    scrapeCommenters: {
      label: "Collect profiles from post comments",
      method: "POST",
      path: "/linkedin-scrape-profiles-from-post-comments",
      body: {
        postUrl: "postUrl",
        add_comments: "addComments",
        comments_offset: "commentsOffset",
        comments_limit: "commentsLimit",
      },
      fields: ["postUrl", "addComments", "commentsOffset", "commentsLimit", "additionalFields"],
      required: ["postUrl"],
    },
    scrapePosts: {
      label: "Collect posts of a profile",
      method: "POST",
      path: "/linkedin-scrape-posts",
      body: { linkedinUrl: "linkedinUrl", limit: "limit", offset: "offset" },
      fields: ["linkedinUrl", "limit", "offset", "additionalFields"],
      required: ["linkedinUrl"],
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

class BrowserflowPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default BrowserflowPlugin;
