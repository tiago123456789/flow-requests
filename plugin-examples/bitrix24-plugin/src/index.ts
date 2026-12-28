import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "Bitrix24Plugin",
  description: "Manage Bitrix24 leads, deals, contacts and companies, or call any REST method.",
  aiDescription: "Manage Bitrix24 leads, deals, contacts and companies, or call any REST method. Select an action, then fill in the settings that belong to it.",
  baseUrl: "{webhookUrl}",
  failures: [{
  path: "error",
}],
  defaultAction: "create",
  connection: ["webhookUrl"],
  requiredConnection: ["webhookUrl"],
  fields: {
    webhookUrl: {
      label: "Webhook URL",
      info: "Inbound webhook URL, such as https://company.bitrix24.com/rest/1/code/.",
      secret: true,
    },
    entity: {
      label: "Record type",
      info: "Kind of CRM record.",
      kind: "select",
      options: ["deal", "lead", "contact", "company"],
      default: "deal",
    },
    recordFields: {
      label: "Fields (JSON)",
      info: "Fields such as {\"TITLE\":\"New deal\",\"OPPORTUNITY\":100}.",
      kind: "json",
    },
    recordId: { label: "Record ID", info: "ID of the record." },
    filter: {
      label: "Filter (JSON)",
      info: "Filter such as {\">OPPORTUNITY\":100}.",
      kind: "json",
    },
    select: { label: "Select", info: "Fields to return, such as ID,TITLE.", kind: "list" },
    order: { label: "Order (JSON)", info: "Sort order, such as {\"ID\":\"DESC\"}.", kind: "json" },
    start: { label: "Start", info: "Records to skip, in steps of 50.", kind: "number" },
    taskTitle: { label: "Task title", info: "Title of the task." },
    taskDescription: { label: "Task description", info: "Description of the task.", kind: "textarea" },
    responsibleId: { label: "Responsible ID", info: "User ID of the person responsible." },
    deadline: { label: "Deadline", info: "Deadline, in ISO 8601 format." },
    method: { label: "Method", info: "REST method, such as crm.item.list." },
    params: {
      label: "Parameters (JSON)",
      info: "Parameters of the method.",
      kind: "json",
      default: "{}",
    },
  },
  actions: {
    create: {
      label: "Create CRM record",
      method: "POST",
      path: "/crm.{entity}.add.json",
      body: { fields: "recordFields" },
      fields: ["entity", "recordFields"],
      required: ["entity", "recordFields"],
    },
    get: {
      label: "Get CRM record",
      method: "POST",
      path: "/crm.{entity}.get.json",
      body: { id: "recordId" },
      fields: ["entity", "recordId"],
      required: ["entity", "recordId"],
    },
    list: {
      label: "List CRM records",
      method: "POST",
      path: "/crm.{entity}.list.json",
      body: { filter: "filter", select: "select", order: "order", start: "start" },
      fields: ["entity", "filter", "select", "order", "start"],
      required: ["entity"],
    },
    update: {
      label: "Update CRM record",
      method: "POST",
      path: "/crm.{entity}.update.json",
      body: { id: "recordId", fields: "recordFields" },
      fields: ["entity", "recordId", "recordFields"],
      required: ["entity", "recordId", "recordFields"],
    },
    delete: {
      label: "Delete CRM record",
      method: "POST",
      path: "/crm.{entity}.delete.json",
      body: { id: "recordId" },
      fields: ["entity", "recordId"],
      required: ["entity", "recordId"],
    },
    listFields: {
      label: "List CRM fields",
      method: "POST",
      path: "/crm.{entity}.fields.json",
      fields: ["entity"],
      required: ["entity"],
    },
    createTask: {
      label: "Create task",
      method: "POST",
      path: "/tasks.task.add.json",
      body: {
        "fields.TITLE": "taskTitle",
        "fields.DESCRIPTION": "taskDescription",
        "fields.RESPONSIBLE_ID": "responsibleId",
        "fields.DEADLINE": "deadline",
      },
      fields: ["taskTitle", "taskDescription", "responsibleId", "deadline"],
      required: ["taskTitle", "responsibleId"],
    },
    callMethod: {
      label: "Call REST method",
      method: "POST",
      path: "/{method}.json",
      body: { "*": "params" },
      fields: ["method", "params"],
      required: ["method"],
    },
  },
};

class Bitrix24Plugin extends RestPlugin {
  protected readonly definition = definition;
}

export default Bitrix24Plugin;
