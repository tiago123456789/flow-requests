import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "TranscriptLolPlugin",
  description: "Create recordings from media URLs and read their transcripts in Transcript.lol.",
  aiDescription: "Create recordings from media URLs and read their transcripts in Transcript.lol. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://transcript.lol/api/v1",
  headers: {
    Authorization: "Bearer {accessToken}",
  },
  defaultAction: "createRecording",
  connection: ["accessToken"],
  requiredConnection: ["accessToken"],
  fields: {
    accessToken: { label: "Access token", info: "Transcript.lol access token.", secret: true },
    workspaceId: { label: "Workspace ID", info: "ID of the workspace. List workspaces returns it." },
    title: { label: "Title", info: "Title to show or save." },
    language: { label: "Language", info: "Language of the recording, such as en." },
    sourceUrl: { label: "Source URL", info: "Public URL of the audio or video." },
    externalId: { label: "External ID", info: "Your own ID for the recording." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    recordingId: { label: "Recording ID", info: "ID of the recording." },
    transcriptFormat: {
      label: "Transcript format",
      info: "Format of the transcript.",
      kind: "select",
      options: ["text", "json", "srt", "vtt", "csv"],
      default: "text",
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
    listWorkspaces: { label: "List workspaces", method: "GET", path: "/spaces", fields: [] },
    createRecording: {
      label: "Create recording from URL",
      method: "POST",
      path: "/spaces/{workspaceId}/recordings",
      body: {
        title: "title",
        language: "language",
        sourceUrl: "sourceUrl",
        externalId: "externalId",
      },
      constants: { mediaType: "AUDIO", source: "URL" },
      fields: ["workspaceId", "title", "language", "sourceUrl", "externalId", "additionalFields"],
      required: ["workspaceId", "title", "language", "sourceUrl"],
    },
    getRecording: {
      label: "Get recording",
      method: "GET",
      path: "/spaces/{workspaceId}/recordings/{recordingId}",
      fields: ["workspaceId", "recordingId"],
      required: ["workspaceId", "recordingId"],
    },
    listRecordings: {
      label: "List recordings",
      method: "GET",
      path: "/spaces/{workspaceId}/recordings",
      fields: ["workspaceId", "additionalFields"],
      required: ["workspaceId"],
    },
    getTranscript: {
      label: "Get transcript",
      method: "GET",
      path: "/spaces/{workspaceId}/recordings/{recordingId}/transcript",
      query: { format: "transcriptFormat" },
      fields: ["workspaceId", "recordingId", "transcriptFormat"],
      required: ["workspaceId", "recordingId"],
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

class TranscriptLolPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default TranscriptLolPlugin;
