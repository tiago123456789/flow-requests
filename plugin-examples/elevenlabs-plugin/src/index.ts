import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "ElevenLabsPlugin",
  description: "Generate speech, transcribe audio and manage voices with ElevenLabs.",
  aiDescription: "Generate speech, transcribe audio and manage voices with ElevenLabs. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.elevenlabs.io",
  headers: {
    "xi-api-key": "{apiKey}",
  },
  defaultAction: "textToSpeech",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "ElevenLabs API key.", secret: true },
    voiceId: { label: "Voice ID", info: "ID of the voice. Use the List voices action to find it." },
    outputFormat: { label: "Output format", info: "Audio format, such as mp3_44100_128." },
    text: { label: "Text", info: "Text content.", kind: "textarea" },
    modelId: { label: "Model ID", info: "Text-to-speech model, such as eleven_multilingual_v2." },
    voiceSettings: {
      label: "Voice settings (JSON)",
      info: "Optional object with stability, similarity_boost, style and speed.",
      kind: "json",
    },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    audio: { label: "Audio file", info: "Audio to process.", kind: "file" },
    sttModelId: { label: "Model ID", info: "Transcription model.", default: "scribe_v1" },
    languageCode: {
      label: "Language code",
      info: "Language of the audio. Detected automatically when empty.",
    },
    diarize: { label: "Diarize", info: "Whether to label who is speaking.", kind: "boolean" },
    stsModelId: {
      label: "Model ID",
      info: "Speech-to-speech model, such as eleven_multilingual_sts_v2.",
    },
    durationSeconds: {
      label: "Duration seconds",
      info: "Length of the sound effect in seconds.",
      kind: "number",
    },
    search: { label: "Search", info: "Text to search for in voice names." },
    pageSize: { label: "Page size", info: "Number of voices to return.", kind: "number" },
    voiceName: { label: "Voice name", info: "Name for the cloned voice." },
    description: { label: "Description", info: "Description text.", kind: "textarea" },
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
    textToSpeech: {
      label: "Text to speech",
      method: "POST",
      path: "/v1/text-to-speech/{voiceId}",
      query: { output_format: "outputFormat" },
      body: { text: "text", model_id: "modelId", voice_settings: "voiceSettings" },
      fields: ["voiceId", "outputFormat", "text", "modelId", "voiceSettings", "additionalFields"],
      required: ["voiceId", "text"],
    },
    speechToText: {
      label: "Speech to text",
      method: "POST",
      path: "/v1/speech-to-text",
      body: {
        file: "audio",
        model_id: "sttModelId",
        language_code: "languageCode",
        diarize: "diarize",
      },
      bodyType: "multipart",
      fields: ["audio", "sttModelId", "languageCode", "diarize", "additionalFields"],
      required: ["audio", "sttModelId"],
    },
    speechToSpeech: {
      label: "Speech to speech",
      method: "POST",
      path: "/v1/speech-to-speech/{voiceId}",
      query: { output_format: "outputFormat" },
      body: { audio: "audio", model_id: "stsModelId" },
      bodyType: "multipart",
      fields: ["voiceId", "outputFormat", "audio", "stsModelId", "additionalFields"],
      required: ["voiceId", "audio"],
    },
    soundEffect: {
      label: "Generate sound effect",
      method: "POST",
      path: "/v1/sound-generation",
      body: { text: "text", duration_seconds: "durationSeconds" },
      fields: ["text", "durationSeconds", "additionalFields"],
      required: ["text"],
    },
    listVoices: {
      label: "List voices",
      method: "GET",
      path: "/v2/voices",
      query: { search: "search", page_size: "pageSize" },
      fields: ["search", "pageSize", "additionalFields"],
    },
    getVoice: {
      label: "Get voice",
      method: "GET",
      path: "/v1/voices/{voiceId}",
      fields: ["voiceId", "additionalFields"],
      required: ["voiceId"],
    },
    cloneVoice: {
      label: "Clone voice from audio",
      method: "POST",
      path: "/v1/voices/add",
      body: { name: "voiceName", files: "audio", description: "description" },
      bodyType: "multipart",
      fields: ["voiceName", "audio", "description", "additionalFields"],
      required: ["voiceName", "audio"],
    },
    deleteVoice: {
      label: "Delete voice",
      method: "DELETE",
      path: "/v1/voices/{voiceId}",
      fields: ["voiceId"],
      required: ["voiceId"],
    },
    listModels: { label: "List models", method: "GET", path: "/v1/models", fields: [] },
    getUser: { label: "Get account and quota", method: "GET", path: "/v1/user", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class ElevenLabsPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default ElevenLabsPlugin;
