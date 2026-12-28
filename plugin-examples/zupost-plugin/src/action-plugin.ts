import { NodeBase, NodeConfig, NodeInput, NodeReturn } from "core-package-mini-n8n";

export type FieldKind =
  | "text"
  | "textarea"
  | "code"
  | "number"
  | "boolean"
  | "list"
  | "json"
  | "file"
  | "select";

export interface FieldDefinition {
  label: string;
  info: string;
  kind?: FieldKind;
  default?: string;
  options?: string[];
  /** Hide the value in error messages. */
  secret?: boolean;
}

export interface ActionDefinition {
  label: string;
  /** Settings used by this action, in display order. */
  fields: string[];
  /** Subset of `fields` that must be filled in. */
  required?: string[];
}

export interface PluginDefinition<A extends ActionDefinition = ActionDefinition> {
  /** Must equal output.library in webpack.config.cjs. */
  name: string;
  description: string;
  aiDescription: string;
  defaultAction: string;
  /** Connection settings, shown for every action. */
  connection: string[];
  requiredConnection: string[];
  fields: Record<string, FieldDefinition>;
  actions: Record<string, A>;
}

export type Values = Record<string, any>;

export interface FileValue {
  bytes: Uint8Array;
  mimeType: string;
  fileName: string;
}

const UI_TYPES: Record<FieldKind, string> = {
  text: "text",
  textarea: "textarea",
  code: "code-editor",
  number: "text",
  boolean: "select",
  list: "text",
  json: "json-editor",
  file: "text",
  select: "select",
};

export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export function fromBase64(base64: string): Uint8Array {
  const normalized = base64.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(normalized), (char) => char.charCodeAt(0));
}

/** Loads a file from a Base64 data URL or a public http(s) URL. */
export async function loadFile(source: string): Promise<FileValue> {
  if (source.startsWith("data:")) {
    const comma = source.indexOf(",");
    const meta = source.slice(5, comma).split(";");
    if (comma < 0 || !meta.includes("base64")) {
      throw new Error("File data URLs must be Base64 encoded.");
    }
    const mimeType = meta[0] || "application/octet-stream";
    const extension = (mimeType.split("/")[1] ?? "bin").replace(/[^a-z0-9]/gi, "");
    return { bytes: fromBase64(source.slice(comma + 1)), mimeType, fileName: `file.${extension}` };
  }
  if (/^https?:\/\//i.test(source)) {
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`Could not download the file (HTTP ${response.status}).`);
    }
    return {
      bytes: new Uint8Array(await response.arrayBuffer()),
      mimeType: response.headers.get("content-type")?.split(";")[0] || "application/octet-stream",
      fileName: new URL(source).pathname.split("/").pop() || "file.bin",
    };
  }
  throw new Error("Files must be a Base64 data URL or an http(s) URL.");
}

/** Base for plugins whose `action` setting selects the operation and the visible fields. */
export abstract class ActionPlugin<A extends ActionDefinition = ActionDefinition> extends NodeBase {
  protected abstract readonly definition: PluginDefinition<A>;

  /** Fields whose {{...}} belongs to another syntax and is not evaluated as a flow expression. */
  protected readonly rawFields: string[] = [];

  protected abstract run(action: string, values: Values): Promise<NodeReturn>;

  constructor(state: any) {
    super(state);
  }

  getConfig(): NodeConfig {
    const { name, description, aiDescription, actions, connection, requiredConnection } =
      this.definition;
    const properties: any[] = [
      {
        label: "Action",
        name: "action",
        type: "select",
        required: true,
        default: this.definition.defaultAction,
        info: "What this step should do. The fields below change with the selected action.",
        ai_description: "Operation to run. Only fill in the settings that belong to it.",
        options: Object.entries(actions).map(([value, { label }]) => ({ label, value })),
      },
      ...connection.map((field) => this.property(field, requiredConnection.includes(field))),
    ];
    for (const [action, { fields, required = [] }] of Object.entries(actions)) {
      for (const field of fields) {
        properties.push({
          ...this.property(field, required.includes(field)),
          conditionShow: [{ keyCheck: "action", valueExpected: action }],
        });
      }
    }
    return { name, type: name, description, ai_description: aiDescription, properties };
  }

  async execute(node: NodeInput): Promise<NodeReturn> {
    const settings = node.settings ?? {};
    const action = String(this.resolve(settings.action) ?? this.definition.defaultAction);
    if (!Object.hasOwn(this.definition.actions, action)) {
      throw new Error(`${this.definition.name}: Unknown action "${action}".`);
    }
    const { fields, required = [] } = this.definition.actions[action]!;
    const values: Values = {};
    for (const field of [...this.definition.connection, ...fields]) {
      const value = this.read(field, settings[field]);
      if (value !== undefined) values[field] = value;
    }
    for (const field of [...this.definition.requiredConnection, ...required]) {
      if (values[field] === undefined) {
        throw new Error(
          `${this.definition.name}: "${this.definition.fields[field]!.label}" is required for the action "${action}".`
        );
      }
    }
    try {
      return await this.run(action, values);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, error: this.redact(message, values) };
    }
  }

  protected redact(message: string, values: Values): string {
    for (const [field, value] of Object.entries(values)) {
      if (this.definition.fields[field]?.secret && String(value).length > 3) {
        message = message.split(String(value)).join("***");
        message = message.split(encodeURIComponent(String(value))).join("***");
      }
    }
    return message;
  }

  private property(field: string, required: boolean) {
    const { label, info, kind = "text", options, default: value } = this.definition.fields[field]!;
    const choices = kind === "boolean" ? ["true", "false"] : options;
    return {
      label,
      name: field,
      type: UI_TYPES[kind],
      required,
      default: value ?? null,
      info,
      ai_description: info,
      ...(choices ? { options: choices.map((option) => ({ label: option, value: option })) } : {}),
    };
  }

  private resolve(value: unknown): unknown {
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "string") return value;
    const resolved = this.parseExpression(value);
    return resolved.trim() === "" ? undefined : resolved;
  }

  private read(field: string, raw: unknown): unknown {
    const { kind = "text", label, default: fallback, options } = this.definition.fields[field]!;
    const value = (this.rawFields.includes(field) ? raw || undefined : this.resolve(raw)) ?? fallback;
    if (value === undefined) return undefined;
    const invalid = (expected: string) =>
      new Error(`${this.definition.name}: "${label}" must be ${expected}.`);
    switch (kind) {
      case "number": {
        const number = Number(value);
        if (!Number.isFinite(number)) throw invalid("a number");
        return number;
      }
      case "boolean": {
        const text = String(value).trim().toLowerCase();
        if (text !== "true" && text !== "false") throw invalid("true or false");
        return text === "true";
      }
      case "list": {
        if (Array.isArray(value)) return value;
        const text = String(value).trim();
        if (text.startsWith("[")) {
          try {
            return JSON.parse(text);
          } catch {
            throw invalid("a comma-separated list or a JSON array");
          }
        }
        return text.split(",").map((item) => item.trim()).filter(Boolean);
      }
      case "json": {
        if (typeof value !== "string") return value;
        try {
          return JSON.parse(value);
        } catch {
          throw invalid("valid JSON");
        }
      }
      case "select":
        if (options && !options.includes(String(value))) {
          throw invalid(`one of: ${options.join(", ")}`);
        }
        return String(value);
      case "textarea":
      case "code":
        return typeof value === "object" ? JSON.stringify(value) : String(value);
      default:
        return typeof value === "object" ? JSON.stringify(value) : String(value).trim();
    }
  }
}
