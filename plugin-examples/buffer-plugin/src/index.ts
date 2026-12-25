import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "BufferPlugin",
  description: "Create posts and ideas in Buffer and list organizations and channels.",
  aiDescription: "Create posts and ideas in Buffer. List organizations, then channels, to find the IDs. Use the graphql action for anything else.",
  baseUrl: "https://api.buffer.com",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  failures: [
    { path: "errors" },
    { path: "data.createPost.message" },
    { path: "data.createIdea.message" },
  ],
  defaultAction: "createPost",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "Buffer API key.", secret: true },
    channelId: { label: "Channel ID", info: "Channel ID. List channels returns it." },
    postText: { label: "Post text", info: "Text of the post.", kind: "textarea" },
    shareMode: {
      label: "Share mode",
      info: "Add to the queue, or publish at a specific time.",
      kind: "select",
      options: ["addToQueue", "customScheduled"],
      default: "addToQueue",
    },
    schedulingType: {
      label: "Scheduling type",
      info: "Publish automatically, or send a reminder.",
      kind: "select",
      options: ["automatic", "notification"],
      default: "automatic",
    },
    dueAt: {
      label: "Due at",
      info: "Publish time in ISO 8601 format. Needed for customScheduled.",
    },
    assets: {
      label: "Media (JSON)",
      info: "JSON array such as [{\"image\":{\"url\":\"https://...\"}}] or [{\"video\":{\"url\":\"https://...\"}}].",
      kind: "json",
      default: "[]",
    },
    metadata: {
      label: "Channel settings (JSON)",
      info: "Settings some channels need, such as {\"instagram\":{\"type\":\"post\"}}.",
      kind: "json",
    },
    organizationId: { label: "Organization ID", info: "Organization ID. List organizations returns it." },
    ideaTitle: { label: "Idea title", info: "Title of the idea." },
    ideaText: { label: "Idea text", info: "Text of the idea.", kind: "textarea" },
    graphql: { label: "GraphQL query", info: "Query or mutation to run.", kind: "code" },
    variables: { label: "Variables (JSON)", info: "GraphQL variables object.", kind: "json" },
  },
  actions: {
    createPost: {
      label: "Create post",
      method: "POST",
      path: "/graphql",
      body: {
        "variables.input.channelId": "channelId",
        "variables.input.text": "postText",
        "variables.input.mode": "shareMode",
        "variables.input.schedulingType": "schedulingType",
        "variables.input.dueAt": "dueAt",
        "variables.input.assets": "assets",
        "variables.input.metadata": "metadata",
      },
      constants: {
        query: "mutation CreatePost($input: CreatePostInput!) { createPost(input: $input) { ... on PostActionSuccess { post { id status text dueAt channelId externalLink } } ... on MutationError { message } } }",
      },
      fields: [
        "channelId",
        "postText",
        "shareMode",
        "schedulingType",
        "dueAt",
        "assets",
        "metadata",
      ],
      required: ["channelId"],
    },
    createIdea: {
      label: "Create idea",
      method: "POST",
      path: "/graphql",
      body: {
        "variables.input.organizationId": "organizationId",
        "variables.input.content.title": "ideaTitle",
        "variables.input.content.text": "ideaText",
      },
      constants: {
        query: "mutation CreateIdea($input: CreateIdeaInput!) { createIdea(input: $input) { ... on Idea { id content { title text } } ... on IdeaResponse { idea { id content { title text } } } ... on MutationError { message } } }",
      },
      fields: ["organizationId", "ideaTitle", "ideaText"],
      required: ["organizationId", "ideaText"],
    },
    listOrganizations: {
      label: "List organizations",
      method: "POST",
      path: "/graphql",
      constants: { query: "query { account { organizations { id name } } }" },
      fields: [],
    },
    listChannels: {
      label: "List channels",
      method: "POST",
      path: "/graphql",
      body: { "variables.input.organizationId": "organizationId" },
      constants: {
        query: "query GetChannels($input: ChannelsInput!) { channels(input: $input) { id name service type isLocked isDisconnected } }",
      },
      fields: ["organizationId"],
      required: ["organizationId"],
    },
    graphql: {
      label: "Run GraphQL query",
      method: "POST",
      path: "/graphql",
      body: { query: "graphql", variables: "variables" },
      fields: ["graphql", "variables"],
      required: ["graphql"],
    },
  },
};

class BufferPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default BufferPlugin;
