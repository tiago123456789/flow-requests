import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "SearchApiPlugin",
  description: "Get structured results from Google, Bing, YouTube, Amazon and other engines with SearchApi.io.",
  aiDescription: "Get structured results from Google, Bing, YouTube, Amazon and other engines with SearchApi.io. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://www.searchapi.io/api/v1",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "search",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "SearchApi key.", secret: true },
    engine: {
      label: "Engine",
      info: "Search engine to use.",
      kind: "select",
      options: [
        "google",
        "google_news",
        "google_maps",
        "google_shopping",
        "google_images",
        "google_videos",
        "google_scholar",
        "google_jobs",
        "google_flights",
        "google_hotels",
        "google_trends",
        "google_ai_mode",
        "bing",
        "bing_news",
        "duckduckgo",
        "baidu",
        "youtube",
        "youtube_video",
        "youtube_transcripts",
        "amazon_search",
        "amazon_product",
        "walmart_search",
        "tiktok_profile",
        "instagram_profile",
      ],
      default: "google",
    },
    q: {
      label: "Query",
      info: "What to search for. Some engines, such as google_flights, use additional fields instead.",
    },
    location: { label: "Location", info: "Place the search comes from, such as New York." },
    gl: { label: "Country", info: "Two-letter country code, such as br." },
    hl: { label: "Interface language", info: "Language code, such as pt." },
    page: { label: "Page", info: "Page number to return.", kind: "number" },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    engineName: { label: "Engine name", info: "Any engine name from the SearchApi documentation." },
    videoId: { label: "Video ID", info: "YouTube video ID." },
    lang: { label: "Lang", info: "Transcript language, such as en." },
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
    search: {
      label: "Search",
      method: "GET",
      path: "/search",
      query: { engine: "engine", q: "q", location: "location", gl: "gl", hl: "hl", page: "page" },
      fields: ["engine", "q", "location", "gl", "hl", "page", "additionalFields"],
      required: ["engine"],
    },
    searchAnyEngine: {
      label: "Search with another engine",
      method: "GET",
      path: "/search",
      query: { engine: "engineName", q: "q" },
      fields: ["engineName", "q", "additionalFields"],
      required: ["engineName"],
    },
    youtubeTranscript: {
      label: "Get YouTube transcript",
      method: "GET",
      path: "/search?engine=youtube_transcripts",
      query: { video_id: "videoId", lang: "lang" },
      fields: ["videoId", "lang", "additionalFields"],
      required: ["videoId"],
    },
    getAccount: { label: "Get account usage", method: "GET", path: "/me", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class SearchApiPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default SearchApiPlugin;
