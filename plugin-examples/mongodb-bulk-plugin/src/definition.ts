import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "MongoDbBulkPlugin",
  description: "Insert, update, delete and find many MongoDB documents in one step.",
  aiDescription: "Insert, update, delete and find many MongoDB documents in one step. Select an action, then fill in the settings that belong to it.",
  defaultAction: "insertMany",
  connection: ["connectionString", "database"],
  requiredConnection: ["connectionString", "database"],
  fields: {
    connectionString: {
      label: "Connection string",
      info: "MongoDB URI, such as mongodb+srv://user:password@cluster.example.net.",
      secret: true,
    },
    database: { label: "Database", info: "Name of the database." },
    collection: { label: "Collection", info: "Name of the collection." },
    documents: { label: "Documents (JSON)", info: "JSON array of documents.", kind: "json" },
    ordered: {
      label: "Ordered",
      info: "Whether to stop at the first error.",
      kind: "boolean",
      default: "true",
    },
    convertIds: {
      label: "Convert ids",
      info: "Whether to turn _id values of 24 hexadecimal characters into ObjectId.",
      kind: "boolean",
      default: "true",
    },
    dateFields: { label: "Date fields", info: "Top-level fields to turn into dates.", kind: "list" },
    filter: { label: "Filter (JSON)", info: "MongoDB filter.", kind: "json" },
    update: {
      label: "Update (JSON)",
      info: "Update such as {\"$set\":{\"active\":true}}.",
      kind: "json",
    },
    upsert: {
      label: "Upsert",
      info: "Whether to insert a document if none matches.",
      kind: "boolean",
      default: "false",
    },
    allowEmptyFilter: {
      label: "Allow empty filter",
      info: "Whether an empty filter may change every document.",
      kind: "boolean",
      default: "false",
    },
    projection: { label: "Projection (JSON)", info: "Fields to return.", kind: "json" },
    sort: { label: "Sort (JSON)", info: "Sort order, such as {\"createdAt\":-1}.", kind: "json" },
    limit: { label: "Limit", info: "Maximum number of documents.", kind: "number", default: "50" },
    skip: { label: "Skip", info: "Documents to skip.", kind: "number", default: "0" },
    operations: {
      label: "Operations (JSON)",
      info: "JSON array of bulkWrite operations.",
      kind: "json",
    },
  },
  actions: {
    insertMany: {
      label: "Insert documents",
      fields: ["collection", "documents", "ordered", "convertIds", "dateFields"],
      required: ["collection", "documents"],
    },
    updateMany: {
      label: "Update documents",
      fields: ["collection", "filter", "update", "upsert", "allowEmptyFilter", "convertIds"],
      required: ["collection", "filter", "update"],
    },
    deleteMany: {
      label: "Delete documents",
      fields: ["collection", "filter", "allowEmptyFilter", "convertIds"],
      required: ["collection", "filter"],
    },
    find: {
      label: "Find documents",
      fields: ["collection", "filter", "projection", "sort", "limit", "skip", "convertIds"],
      required: ["collection"],
    },
    bulkWrite: {
      label: "Run bulk write",
      fields: ["collection", "operations", "ordered", "convertIds"],
      required: ["collection", "operations"],
    },
  },
};
