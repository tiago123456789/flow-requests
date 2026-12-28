import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "JevPlugin",
  description: "Answer yes/no, choice and score questions about text or data with Jev, including a confidence.",
  aiDescription: "Answer yes/no, choice and score questions about text or data with Jev, including a confidence. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "{baseUrl}",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "ask",
  connection: ["baseUrl", "apiKey"],
  requiredConnection: ["baseUrl", "apiKey"],
  fields: {
    baseUrl: { label: "API URL", info: "Jev API URL.", default: "https://api.typesafe.ai" },
    apiKey: { label: "API key", info: "Jev API key.", secret: true },
    model: {
      label: "Model",
      info: "Jev model. List models returns the names.",
      default: "jev-latest",
    },
    state: { label: "State", info: "Content the questions are about.", kind: "textarea" },
    questions: {
      label: "Questions (JSON)",
      info: "Map of questions, such as {\"is_urgent\":{\"type\":\"noul\",\"instructions\":\"Is this urgent?\"}}.",
      kind: "json",
    },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    yesNoQuestion: { label: "Question", info: "Yes/no question about the content." },
    choiceQuestion: {
      label: "Choice question",
      info: "Question that is answered with one of the choices.",
    },
    choices: {
      label: "Choices (JSON)",
      info: "Choices with a description, such as {\"billing\":\"Payment problems\",\"other\":null}.",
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
    ask: {
      label: "Ask several questions",
      method: "POST",
      path: "/v1/systemone",
      body: { model: "model", state: "state", questions: "questions" },
      fields: ["model", "state", "questions", "additionalFields"],
      required: ["model", "state", "questions"],
    },
    yesNo: {
      label: "Ask yes/no question",
      method: "POST",
      path: "/v1/systemone",
      body: { model: "model", state: "state", "questions.answer.instructions": "yesNoQuestion" },
      constants: { "questions.answer.type": "noul" },
      fields: ["model", "state", "yesNoQuestion", "additionalFields"],
      required: ["model", "state", "yesNoQuestion"],
    },
    choose: {
      label: "Choose one option",
      method: "POST",
      path: "/v1/systemone",
      body: {
        model: "model",
        state: "state",
        "questions.answer.instructions": "choiceQuestion",
        "questions.answer.criteria": "choices",
      },
      constants: { "questions.answer.type": "choice" },
      fields: ["model", "state", "choiceQuestion", "choices", "additionalFields"],
      required: ["model", "state", "choiceQuestion", "choices"],
    },
    listModels: { label: "List models", method: "GET", path: "/v1/models", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class JevPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default JevPlugin;
