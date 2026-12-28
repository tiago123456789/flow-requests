import { Hono } from "hono";
import { cors } from "hono/cors";
import prometheusMetricsUtil from "./utils/prometheus-metrics.util.ts";
import { getDb, initDatabase, isWebhookMode } from "./db/knex.ts";
import {
  encodeJsonbValue,
  encryptFlowBlobForJsonb,
} from "./utils/crypto.util.ts";
import { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPTransport } from "jsr:@hono/mcp";
import { run } from "./utils/execute-flow.util.ts"
import {
  createFilteredMcpServer,
  createLoggedTool,
  start,
} from "./tools/index.ts";
import { syncMcpFlowTools } from "./tools/mcp-flows-registry.ts";
import { validateMcpFlowPayload } from "./utils/validate-mcp-flow.util.ts";
import {
  validateMcpProxyConfig,
  importToolsFromServer,
} from "./utils/mcp-proxy-client.util.ts";
import { buildZodRawShape } from "./utils/build-zod-schema.util.ts";
import { getFlowRequestExecutionData } from "./utils/flow-request-data.util.ts";
import { getFlowLogsPage } from "./utils/flow-logs.util.ts";
import { renderFormHtml } from "./utils/form-render.util.ts";
import { validateFormFlowData } from "./utils/form-flow.util.ts";
import { deleteFlowRequest } from "./utils/delete-flow-request.util.ts";
import {
  duplicateFlowRequest,
  FlowRequestNameConflictError,
  renameFlowRequest,
  updateFlowRequest,
} from "./utils/flow-request-mutations.util.ts";
import { deleteFlowMcpTools } from "./utils/delete-flow-mcp-tools.util.ts";
import { Cron } from "croner";
import { startScheduler } from "./scheduler.ts";
import {
  authenticateMcpGroupToken,
  createMcpGroup,
  deleteMcpGroup,
  duplicateMcpGroup,
  getAvailableMcpToolsPage,
  getMcpGroup,
  getMcpGroupsPage,
  McpGroupError,
  removeToolFromMcpGroup,
  resetMcpGroupToken,
  updateMcpGroup,
} from "./utils/mcp-groups.util.ts";
import type { McpGroup } from "./utils/mcp-groups.util.ts";
import {
  createCredential,
  CredentialError,
  deleteCredential,
  getCredential,
  getCredentialsPage,
  updateCredential,
} from "./utils/credentials.util.ts";

const app = new Hono();
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
app.use("/*", cors());

// ── Prometheus: public metrics endpoint ──────────────────────────────────────
app.get("/metrics", async (c) => {
  const registry = prometheusMetricsUtil.getRegistry();
  const metrics = await registry.metrics();
  return c.text(metrics, 200, { "Content-Type": registry.contentType });
});

// ── Prometheus: HTTP instrumentation middleware ───────────────────────────────
// Records http_requests_total (counter) and http_request_duration_seconds
// (histogram) for every route with labels {method, route, status_code}.
// The /metrics route itself is excluded to avoid self-referential noise.
app.use("/*", async (c, next) => {
  if (c.req.path === "/metrics") return next();

  const start = performance.now();
  await next();

  const durationSeconds = (performance.now() - start) / 1000;
  const method = c.req.method;
  // routePath is the registered pattern (e.g. /flow-requests/:id/logs),
  // avoiding high cardinality from raw parameterised paths.
  const route = c.req.routePath ?? c.req.path;
  const statusCode = String(c.res.status);
  const labelNames = ["method", "route", "status_code"];
  const labels = { method, route, status_code: statusCode };

  // Counter — total requests
  const counter = prometheusMetricsUtil.getMetrics({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    type: "counter",
    labelNames,
  }) as import("prom-client").Counter;
  counter.inc(labels);

  // Histogram — request duration (observe pre-measured elapsed value)
  const histogram = prometheusMetricsUtil.getMetrics({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    type: "histogram",
    labelNames,
  }) as import("prom-client").Histogram;
  histogram.observe(labels, durationSeconds);
});


function getApiKey(c: any): string | undefined {
  return c.req.header("api-key") || c.req.query("api-key");
}

function checkApiKey(c: any) {
  const configuredApiKey = Deno.env.get("API_KEY");
  const apiKey = getApiKey(c);
  if (!configuredApiKey || apiKey !== configuredApiKey) {
    return c.text("Unauthorized", 401);
  }
  return null;
}

type McpAuth = { kind: "admin" } | { kind: "group"; group: McpGroup };

async function resolveMcpAuth(c: any): Promise<McpAuth | null> {
  const apiKey = getApiKey(c);
  if (!apiKey) return null;

  const configuredApiKey = Deno.env.get("API_KEY");
  if (configuredApiKey && apiKey === configuredApiKey) {
    return { kind: "admin" };
  }

  if (apiKey.startsWith("mg_")) {
    const group = await authenticateMcpGroupToken(apiKey);
    if (group) return { kind: "group", group };
  }

  return null;
}

function parsePagination(c: any, defaultLimit: number) {
  const parsedPage = Number.parseInt(c.req.query("page") ?? "1", 10);
  const parsedLimit = Number.parseInt(
    c.req.query("limit") ?? String(defaultLimit),
    10,
  );
  return {
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
    limit: Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 100)
      : defaultLimit,
  };
}

function handleMcpGroupError(c: any, error: unknown) {
  if (error instanceof McpGroupError) {
    return c.json({ error: error.message }, error.status as any);
  }
  console.error("[MCP-GROUPS] Unexpected error:", error);
  return c.json({ error: "Internal server error" }, 500);
}

function handleCredentialError(c: any, error: unknown) {
  if (error instanceof CredentialError) {
    return c.json({ error: error.message }, error.status as any);
  }
  // Database errors can carry the statement, so log only the message.
  console.error(
    "[CREDENTIALS] Unexpected error:",
    error instanceof Error ? error.message : "unknown",
  );
  return c.json({ error: "Internal server error" }, 500);
}

const mcpServer = new McpServer({
  name: "run-flow-requests-remotly-mcp",
  version: "1.0.0",
});

app.get("/health", (c) => c.json({ message: "ok" }))

app.post("/run", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json();
  if (!body.plugins) body.plugins = [];
  if (!body.flow) body.flow = { data: { nodes: [], envData: [] } };

  const headers = Object.fromEntries(c.req.raw.headers.entries());
  const query = Object.fromEntries(new URL(c.req.url).searchParams);
  const workflowEngine = await run(
    headers,
    body,
    query,
    body.plugins,
    body.flow,
    body.flow_request_id ?? null,
    null,
  );

  return c.json({
    status: "ok",
    steps: workflowEngine.getState().steps,
  });
});

app.get("/flow-requests", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const parsedPage = Number.parseInt(c.req.query("page") ?? "1", 10);
  const parsedLimit = Number.parseInt(c.req.query("limit") ?? "10", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 100)
    : 10;
  // `name` filters by flow name; `search` is kept as an alias for older clients.
  const search = (c.req.query("name") ?? c.req.query("search") ?? "").trim();
  // Escape LIKE wildcards so the term matches literally (Postgres escape char is `\`).
  const escapedSearch = search.replace(/[\\%_]/g, "\\$&");

  const db = getDb();
  const baseQuery = () => {
    const query = db("flow_requests");
    if (search) query.whereILike("name", `%${escapedSearch}%`);
    return query;
  };

  const [countResult, rows] = await Promise.all([
    baseQuery().count<{ count: string }[]>("id as count").first(),
    baseQuery()
      .select("id", "name", "description", "data", "flow")
      .orderBy("name", "asc")
      .offset((page - 1) * limit)
      .limit(limit),
  ]);

  const total = Number(countResult?.count ?? 0);
  const ids = rows.map((row: Record<string, any>) => row.id);
  const [schedules, mcpTools, forms] = ids.length
    ? await Promise.all([
      db("scheduled_flows")
        .select("id", "flow_request_id", "cron_expression", "next_execution_at")
        .whereIn("flow_request_id", ids)
        .orderBy("next_execution_at", "asc"),
      db("mcp_flows")
        .select("id", "flow_request_id", "name", "description")
        .whereIn("flow_request_id", ids)
        .orderBy("name", "asc"),
      db("forms_flows")
        .select("id", "flow_request_id", "description", "created_at")
        .whereIn("flow_request_id", ids)
        .orderBy("created_at", "asc"),
    ])
    : [[], [], []];

  const groupByFlow = (items: Record<string, any>[]) => {
    const grouped = new Map<string, Record<string, any>[]>();
    for (const { flow_request_id, ...item } of items) {
      const list = grouped.get(flow_request_id) ?? [];
      list.push(item);
      grouped.set(flow_request_id, list);
    }
    return grouped;
  };
  const schedulesByFlow = groupByFlow(schedules);
  const mcpToolsByFlow = groupByFlow(mcpTools);
  const formsByFlow = groupByFlow(forms);

  const data = await Promise.all(
    rows.map(async (row: Record<string, any>) => {
      const { flow, plugins } = await getFlowRequestExecutionData(row);
      return {
        id: row.id,
        name: row.name,
        description: row.description ?? null,
        flow,
        plugins,
        hasScheduler: schedulesByFlow.has(row.id),
        hasForm: formsByFlow.has(row.id),
        hasMcp: mcpToolsByFlow.has(row.id),
        schedules: schedulesByFlow.get(row.id) ?? [],
        mcp_tools: mcpToolsByFlow.get(row.id) ?? [],
        forms: formsByFlow.get(row.id) ?? [],
      };
    }),
  );

  return c.json({
    data,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

app.post("/flow-requests", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name) return c.json({ error: "name is required" }, 400);

  const db = getDb();
  const existing = await db("flow_requests").where("name", name).first();

  if (existing) {
    const encryptedData = await encryptFlowBlobForJsonb(body || {});
    const encryptedFlow = body?.flow
      ? await encryptFlowBlobForJsonb(body.flow)
      : existing.flow == null
      ? null
      : encodeJsonbValue(existing.flow);
    await db("flow_requests").where("id", existing.id).update({
      data: encryptedData,
      flow: encryptedFlow,
      description: body?.description || existing.description,
      schema: body?.schema ? JSON.stringify(body.schema) : existing.schema,
    });
    return c.json({ id: existing.id, updated: true }, 200);
  }

  const encryptedData = await encryptFlowBlobForJsonb(body || {});
  const encryptedFlow = body?.flow
    ? await encryptFlowBlobForJsonb(body.flow)
    : null;
  const result = await db("flow_requests")
    .insert({
      name,
      data: encryptedData,
      flow: encryptedFlow,
      description: body?.description || null,
      schema: JSON.stringify(body?.schema || []),
    })
    .returning("id");

  return c.json({ id: result[0].id, created: true }, 201);
});

app.post("/forms", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  const flowRequestId = typeof body?.flow_request_id === "string"
    ? body.flow_request_id.trim()
    : "";
  const description = typeof body?.description === "string"
    ? body.description.trim()
    : "";
  const data = body?.data;

  if (!UUID_PATTERN.test(flowRequestId)) {
    return c.json({ error: "flow_request_id must be a UUID" }, 400);
  }
  if (description.length > 150) {
    return c.json({ error: "description must be at most 150 characters" }, 400);
  }
  const validation = validateFormFlowData(data);
  if (!validation.data) {
    return c.json({ error: validation.error ?? "Invalid form data" }, 400);
  }

  const db = getDb();
  const flowRequest = await db("flow_requests").where("id", flowRequestId).first();
  if (!flowRequest) return c.json({ error: "flow_request_id not found" }, 404);

  const [form] = await db("forms_flows")
    .insert({
      data: JSON.stringify({
        ...validation.data,
      }),
      description,
      flow_request_id: flowRequestId,
    })
    .returning(["id"]);

  return c.json({
    id: form.id,
    render_url: `/forms-render/${form.id}`,
  }, 201);
});

app.get("/forms", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const db = getDb();
  const rows = await db("forms_flows")
    .select(
      "forms_flows.id",
      "forms_flows.description",
      "forms_flows.created_at",
      "forms_flows.flow_request_id",
      "flow_requests.name as flow_name",
      db.raw("forms_flows.data->>'title' as title"),
    )
    .leftJoin("flow_requests", "forms_flows.flow_request_id", "flow_requests.id")
    .orderBy("forms_flows.created_at", "desc");

  const forms = rows.map((form: Record<string, any>) => ({
    ...form,
    render_url: `/forms-render/${form.id}`,
  }));

  return c.json({ forms });
});

app.delete("/forms/:formId", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const formId = c.req.param("formId");
  if (!UUID_PATTERN.test(formId)) {
    return c.json({ error: "formId must be a UUID" }, 400);
  }

  const deleted = await getDb()("forms_flows").where("id", formId).del();
  if (!deleted) return c.json({ error: "form not found" }, 404);
  return c.json({ deleted: true, id: formId });
});

app.get("/forms-render/:formId", async (c) => {
  const formId = c.req.param("formId");
  if (!UUID_PATTERN.test(formId)) {
    return c.text("Invalid form id", 400);
  }

  const form = await getDb()("forms_flows").where("id", formId).first();
  if (!form) return c.text("Form not found", 404);

  const data = typeof form.data === "string" ? JSON.parse(form.data) : form.data;
  return c.html(renderFormHtml(formId, data));
});

app.post("/forms-submit/:formId", async (c) => {
  const formId = c.req.param("formId");
  if (!UUID_PATTERN.test(formId)) {
    return c.json({ error: "formId must be a UUID" }, 400);
  }

  const db = getDb();
  const form = await db("forms_flows").where("id", formId).first();
  if (!form) return c.json({ error: "form not found" }, 404);

  const requestBody = await c.req.json().catch(() => null);
  if (!requestBody || typeof requestBody !== "object" || Array.isArray(requestBody)) {
    return c.json({ error: "request body must be a JSON object" }, 400);
  }

  const formData = typeof form.data === "string" ? JSON.parse(form.data) : form.data;
  const submittedValues: Record<string, string | null> = {};
  for (const field of formData.inputs) {
    const value = requestBody[field.name] ?? (field.type === "file" ? null : "");
    if (value !== null && typeof value !== "string") {
      return c.json({ error: `field "${field.name}" must be a string` }, 400);
    }
    if (field.required && (value === null || !value.trim())) {
      return c.json({ error: `field "${field.name}" is required` }, 400);
    }
    if (
      field.type === "select" && value !== null && value !== "" &&
      !field.options.some((option: any) => option.value === value)
    ) {
      return c.json({ error: `field "${field.name}" has an invalid option` }, 400);
    }
    submittedValues[field.name] = value;
  }

  const flowRequest = await db("flow_requests")
    .where("id", form.flow_request_id)
    .first();
  if (!flowRequest) return c.json({ error: "linked flow request not found" }, 404);

  const flowData = await getFlowRequestExecutionData(flowRequest);
  const requestHeaders = Object.fromEntries(c.req.raw.headers.entries());
  const requestQuery = Object.fromEntries(new URL(c.req.url).searchParams);

  try {
    const workflowEngine = await run(
      requestHeaders,
      submittedValues,
      requestQuery,
      flowData.plugins,
      flowData.flow,
      form.flow_request_id,
      flowRequest.name ?? null,
    );
    return c.json({
      status: "ok",
      steps: workflowEngine.getState().steps,
    });
  } catch (error) {
    console.error("Form flow execution failed:", error);
    return c.json({ error: "Form flow execution failed" }, 500);
  }
});

app.delete("/flow-requests/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const deleted = await deleteFlowRequest(id);
  if (!deleted) return c.json({ error: "flow_request not found" }, 404);

  const syncResult = await syncMcpFlowTools(mcpServer, createLoggedTool);
  return c.json({
    deleted: true,
    id: deleted.id,
    mcp_flows_deleted: deleted.mcpFlowsDeleted,
    sync: syncResult,
  });
});

app.get("/flow-requests/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const flowRequest = await getDb()("flow_requests").where("id", id).first();
  if (!flowRequest) return c.json({ error: "flow_request not found" }, 404);

  const { flow, plugins } = await getFlowRequestExecutionData(flowRequest);
  return c.json({
    id: flowRequest.id,
    name: flowRequest.name,
    description: flowRequest.description ?? null,
    flow,
    plugins,
  });
});

app.put("/flow-requests/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }
  const body = await c.req.json().catch(() => null);
  if (!Array.isArray(body?.flow?.data?.nodes)) {
    return c.json({ error: "flow.data.nodes must be an array" }, 400);
  }
  if (body.plugins !== undefined && !Array.isArray(body.plugins)) {
    return c.json({ error: "plugins must be an array" }, 400);
  }

  const updated = await updateFlowRequest(id, {
    flow: body.flow,
    plugins: body.plugins,
  });
  if (!updated) return c.json({ error: "flow_request not found" }, 404);
  return c.json({ ...updated, updated: true });
});

app.patch("/flow-requests/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }
  const body = await c.req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name) return c.json({ error: "name is required" }, 400);

  try {
    const renamed = await renameFlowRequest(id, name);
    if (!renamed) return c.json({ error: "flow_request not found" }, 404);
    return c.json(renamed);
  } catch (error) {
    if (error instanceof FlowRequestNameConflictError) {
      return c.json({ error: error.message }, 409);
    }
    throw error;
  }
});

app.post("/flow-requests/:id/duplicate", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const duplicated = await duplicateFlowRequest(id);
  if (!duplicated) return c.json({ error: "flow_request not found" }, 404);
  return c.json(duplicated, 201);
});

async function flowRequestExists(id: string): Promise<boolean> {
  return !!(await getDb()("flow_requests").where("id", id).first("id"));
}

app.delete("/flow-requests/:id/forms", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }
  if (!(await flowRequestExists(id))) {
    return c.json({ error: "flow_request not found" }, 404);
  }

  const formsDeleted = await getDb()("forms_flows")
    .where("flow_request_id", id)
    .del();
  return c.json({ deleted: true, id, forms_deleted: formsDeleted });
});

app.delete("/flow-requests/:id/schedules", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }
  if (!(await flowRequestExists(id))) {
    return c.json({ error: "flow_request not found" }, 404);
  }

  const schedulesDeleted = await getDb()("scheduled_flows")
    .where("flow_request_id", id)
    .del();
  return c.json({ deleted: true, id, schedules_deleted: schedulesDeleted });
});

app.delete("/flow-requests/:id/mcp-tools", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  try {
    const result = await deleteFlowMcpTools(id);
    if (!result) return c.json({ error: "flow_request not found" }, 404);

    const syncResult = result.mcpToolsDeleted > 0
      ? await syncMcpFlowTools(mcpServer, createLoggedTool)
      : null;
    return c.json({
      deleted: true,
      id,
      mcp_tools_deleted: result.mcpToolsDeleted,
      sync: syncResult,
    });
  } catch (error) {
    return handleMcpGroupError(c, error);
  }
});

app.get("/flow-requests/:id/logs", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const db = getDb();
  const flowRequest = await db("flow_requests").where("id", id).first();
  if (!flowRequest) return c.json({ error: "flow_request not found" }, 404);

  const parsedPage = Number.parseInt(c.req.query("page") ?? "1", 10);
  const parsedLimit = Number.parseInt(c.req.query("limit") ?? "10", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 50)
    : 10;

  const { logs, total } = await getFlowLogsPage(id, page, limit);
  return c.json({
    logs,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

app.post("/scheduled-flows", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  const flowRequestId = typeof body?.flow_request_id === "string"
    ? body.flow_request_id.trim()
    : "";
  const cronExpression = typeof body?.cron_expression === "string"
    ? body.cron_expression.trim()
    : "";

  if (!UUID_PATTERN.test(flowRequestId)) {
    return c.json({ error: "flow_request_id must be a UUID" }, 400);
  }
  if (!cronExpression) {
    return c.json({ error: "cron_expression is required" }, 400);
  }

  let nextExecution: Date;
  try {
    const cron = new Cron(cronExpression, { timezone: "UTC" });
    const nextRun = cron.nextRuns(1, new Date())[0];
    if (!nextRun || Number.isNaN(nextRun.getTime())) {
      return c.json({ error: "cron_expression has no future execution" }, 400);
    }
    nextExecution = nextRun;
  } catch (error) {
    return c.json({
      error: error instanceof Error ? error.message : "invalid cron_expression",
    }, 400);
  }

  const db = getDb();
  const flowRequest = await db("flow_requests").where("id", flowRequestId).first();
  if (!flowRequest) return c.json({ error: "flow_request_id not found" }, 404);

  const [schedule] = await db("scheduled_flows")
    .insert({
      flow_request_id: flowRequestId,
      cron_expression: cronExpression,
      next_execution_at: nextExecution,
    })
    .returning(["id", "flow_request_id", "cron_expression", "created_at", "next_execution_at"]);

  return c.json({ schedule }, 201);
});

app.get("/scheduled-flows", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const schedules = await getDb()("scheduled_flows")
    .select(
      "scheduled_flows.id",
      "scheduled_flows.flow_request_id",
      "scheduled_flows.cron_expression",
      "scheduled_flows.created_at",
      "scheduled_flows.next_execution_at",
      "flow_requests.name as flow_name",
    )
    .join("flow_requests", "scheduled_flows.flow_request_id", "flow_requests.id")
    .orderBy("scheduled_flows.next_execution_at", "asc");

  return c.json({ schedules });
});

app.delete("/scheduled-flows/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!/^[1-9]\d*$/.test(id)) {
    return c.json({ error: "id must be a positive integer" }, 400);
  }

  const deleted = await getDb()("scheduled_flows").where("id", id).del();
  if (!deleted) return c.json({ error: "scheduled flow not found" }, 404);
  return c.json({ deleted: true, id });
});

app.post("/mcp-flows", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  const validationError = validateMcpFlowPayload(body);
  if (validationError) return c.json({ error: validationError }, 400);

  // Fail fast on unsupported zod types before persisting.
  try {
    buildZodRawShape(body.schema);
  } catch (error: any) {
    return c.json({ error: error?.message || "invalid schema" }, 400);
  }

  const db = getDb();
  const flowRequest = await db("flow_requests").where(
    "id",
    body.flow_request_id,
  ).first();
  if (!flowRequest) return c.json({ error: "flow_request_id not found" }, 404);

  const nameTaken = await db("mcp_flows").where("name", body.name).first();
  if (nameTaken) return c.json({ error: `mcp_flow "${body.name}" already exists` }, 409);

  const result = await db("mcp_flows")
    .insert({
      name: body.name,
      description: body.description,
      schema: JSON.stringify(body.schema),
      flow_request_id: body.flow_request_id,
    })
    .returning("id");

  return c.json({ id: result[0].id, refresh_required: true }, 201);
});

app.post("/mcp-servers/import-tools", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    return c.json({ error: "invalid body" }, 400);
  }

  const configError = validateMcpProxyConfig(body.config);
  if (configError) return c.json({ error: configError }, 400);

  const serverName = typeof body.server_name === "string" ? body.server_name.trim() : "";
  if (!serverName) return c.json({ error: "server_name is required" }, 400);
  if (serverName.length > 255) return c.json({ error: "server_name must be 255 characters or fewer" }, 400);

  try {
    const result = await importToolsFromServer(body.config, serverName);
    await syncMcpFlowTools(mcpServer, createLoggedTool);
    return c.json(result, 200);
  } catch (error: any) {
    console.error("[MCP-PROXY] import-tools failed:", error);
    return c.json(
      { error: error?.message || "Failed to connect or import tools" },
      502,
    );
  }
});

app.get("/mcp-connectors", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const { page, limit } = parsePagination(c, 12);
  // `search` matches the connector name or description.
  const search = (c.req.query("search") ?? "").trim();
  // Escape LIKE wildcards so the term matches literally (Postgres escape char is `\`).
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  const db = getDb();
  const baseQuery = () => {
    const query = db("mcp_connectors");
    if (search) {
      query.where((builder: any) =>
        builder
          .whereILike("name", pattern)
          .orWhereILike("description", pattern)
      );
    }
    return query;
  };
  const [countResult, connectors] = await Promise.all([
    baseQuery().count<{ count: string }[]>("id as count").first(),
    baseQuery()
      .select(
        "id",
        "name",
        "description",
        "link",
        "protocol",
        "url",
        "headers",
        "envs",
        "command",
        "args",
      )
      .orderBy("name")
      .orderBy("id")
      .offset((page - 1) * limit)
      .limit(limit),
  ]);
  const total = Number(countResult?.count ?? 0);
  return c.json({
    connectors,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

app.get("/mcp-flows", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const { page, limit } = parsePagination(c, 20);
  // `search` matches the tool name or the server name.
  const search = (c.req.query("search") ?? "").trim();
  // Escape LIKE wildcards so the term matches literally (Postgres escape char is `\`).
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  const db = getDb();
  const baseQuery = () => {
    const query = db("mcp_flows");
    if (search) {
      query.where((builder: any) =>
        builder
          .whereILike("mcp_flows.name", pattern)
          .orWhereILike("mcp_flows.server_name", pattern)
      );
    }
    return query;
  };
  const [countResult, rows] = await Promise.all([
    baseQuery().count<{ count: string }[]>("mcp_flows.id as count").first(),
    baseQuery()
      .select(
        "mcp_flows.*",
        "flow_requests.name as flow_name",
        db.raw(`CASE WHEN mcp_flows.config IS NOT NULL THEN 'proxy' ELSE 'flow' END as kind`),
      )
      .leftJoin("flow_requests", "mcp_flows.flow_request_id", "flow_requests.id")
      .orderBy("mcp_flows.created_at", "desc")
      .orderBy("mcp_flows.id", "desc")
      .offset((page - 1) * limit)
      .limit(limit),
  ]);
  const total = Number(countResult?.count ?? 0);
  return c.json({
    tools: rows,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

app.post("/mcp-flows/refresh", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const result = await syncMcpFlowTools(mcpServer, createLoggedTool);
  return c.json(result);
});

app.get("/mcp-flows/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const db = getDb();
  const row = await db("mcp_flows").where("id", c.req.param("id")).first();
  if (!row) return c.json({ error: "mcp_flow not found" }, 404);
  return c.json({
    ...row,
    kind: row.config != null ? "proxy" : "flow",
  });
});

app.put("/mcp-flows/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  const validationError = validateMcpFlowPayload(body);
  if (validationError) return c.json({ error: validationError }, 400);

  try {
    buildZodRawShape(body.schema);
  } catch (error: any) {
    return c.json({ error: error?.message || "invalid schema" }, 400);
  }

  const db = getDb();
  const existing = await db("mcp_flows").where("id", c.req.param("id")).first();
  if (!existing) return c.json({ error: "mcp_flow not found" }, 404);

  const flowRequest = await db("flow_requests").where(
    "id",
    body.flow_request_id,
  ).first();
  if (!flowRequest) return c.json({ error: "flow_request_id not found" }, 404);

  if (body.name !== existing.name) {
    const nameTaken = await db("mcp_flows").where("name", body.name).first();
    if (nameTaken) {
      return c.json({ error: `mcp_flow "${body.name}" already exists` }, 409);
    }
  }

  await db("mcp_flows").where("id", c.req.param("id")).update({
    name: body.name,
    description: body.description,
    schema: JSON.stringify(body.schema),
    flow_request_id: body.flow_request_id,
    updated_at: db.fn.now(),
  });

  return c.json({ id: c.req.param("id"), refresh_required: true });
});

app.delete("/mcp-flows/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const db = getDb();
  const deleted = await db("mcp_flows").where("id", c.req.param("id")).del();
  if (!deleted) return c.json({ error: "mcp_flow not found" }, 404);
  return c.json({ deleted: true, refresh_required: true });
});

app.get("/mcp-tools", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const { page, limit } = parsePagination(c, 20);
  const { tools, total } = await getAvailableMcpToolsPage(
    page,
    limit,
    c.req.query("search") ?? "",
  );
  return c.json({
    tools,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

app.get("/mcp-groups", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const { page, limit } = parsePagination(c, 10);
  const { groups, total } = await getMcpGroupsPage(page, limit);
  return c.json({
    groups,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

app.post("/mcp-groups", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "invalid body" }, 400);

  try {
    const result = await createMcpGroup({
      name: body.name,
      tools: body.tools ?? [],
    });
    return c.json(result, 201);
  } catch (error) {
    return handleMcpGroupError(c, error);
  }
});

app.get("/mcp-groups/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const group = await getMcpGroup(id);
  if (!group) return c.json({ error: "MCP group not found" }, 404);
  const { jwt_token: _jwtToken, ...view } = group;
  return c.json({ group: view });
});

app.put("/mcp-groups/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "invalid body" }, 400);

  try {
    const group = await updateMcpGroup(id, {
      name: body.name,
      tools: body.tools,
    });
    return c.json({ group });
  } catch (error) {
    return handleMcpGroupError(c, error);
  }
});

app.delete("/mcp-groups/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const deleted = await deleteMcpGroup(id);
  if (!deleted) return c.json({ error: "MCP group not found" }, 404);
  return c.json({ deleted: true });
});

app.post("/mcp-groups/:id/reset-token", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  try {
    const { token } = await resetMcpGroupToken(id);
    return c.json({ token });
  } catch (error) {
    return handleMcpGroupError(c, error);
  }
});

app.post("/mcp-groups/:id/duplicate", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "invalid body" }, 400);

  try {
    const result = await duplicateMcpGroup(id, { name: body.name });
    return c.json(result, 201);
  } catch (error) {
    return handleMcpGroupError(c, error);
  }
});

app.delete("/mcp-groups/:id/tools/:toolName", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  try {
    const group = await removeToolFromMcpGroup(id, c.req.param("toolName"));
    return c.json({ group });
  } catch (error) {
    return handleMcpGroupError(c, error);
  }
});

app.get("/credentials", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const { page, limit } = parsePagination(c, 20);
  const { credentials, total } = await getCredentialsPage(
    page,
    limit,
    c.req.query("search") ?? "",
  );
  return c.json({
    credentials,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

app.post("/credentials", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "invalid body" }, 400);

  try {
    const credential = await createCredential({
      key: body.key,
      value: body.value,
      description: body.description,
    });
    return c.json({ credential }, 201);
  } catch (error) {
    return handleCredentialError(c, error);
  }
});

app.get("/credentials/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const credential = await getCredential(id);
  if (!credential) return c.json({ error: "Credential not found" }, 404);
  return c.json({ credential });
});

app.put("/credentials/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "invalid body" }, 400);

  try {
    const credential = await updateCredential(id, {
      value: body.value,
      description: body.description,
    });
    if (!credential) return c.json({ error: "Credential not found" }, 404);
    return c.json({ credential });
  } catch (error) {
    return handleCredentialError(c, error);
  }
});

app.delete("/credentials/:id", async (c) => {
  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id");
  if (!UUID_PATTERN.test(id)) {
    return c.json({ error: "id must be a UUID" }, 400);
  }

  const deleted = await deleteCredential(id);
  if (!deleted) return c.json({ error: "Credential not found" }, 404);
  return c.json({ deleted: true, id });
});

app.post("/webhooks/:id_flow_request/run", async (c) => {
  if (!isWebhookMode()) {
    return c.text("Webhook mode is disabled", 403);
  }

  const unauthorized = checkApiKey(c);
  if (unauthorized) return unauthorized;

  const id = c.req.param("id_flow_request");
  const db = getDb();

  const flowRequest = await db("flow_requests")
    .where("id", id)
    .first();

  if (!flowRequest) {
    return c.text("Flow request not found", 404);
  }

  const requestHeaders = Object.fromEntries(c.req.raw.headers.entries());
  const requestBody = await c.req.json().catch(() => ({}));
  const requestQuery = Object.fromEntries(new URL(c.req.url).searchParams);

  const flowData = await getFlowRequestExecutionData(flowRequest);
  const workflowEngine = await run(
    requestHeaders,
    requestBody,
    requestQuery,
    flowData.plugins,
    flowData.flow,
    id,
    flowRequest.name ?? null,
  );

  return c.json({
    status: "ok",
    steps: workflowEngine.getState().steps,
  });
});

await initDatabase();
if (Deno.env.get("QUEUE_DB_URL")) {
  await startScheduler();
} else {
  console.warn(
    "QUEUE_DB_URL is not configured; scheduled-flow processing is disabled",
  );
}

await start(mcpServer)

const transport = new StreamableHTTPTransport();

app.all("/mcp", async (c) => {
  const auth = await resolveMcpAuth(c);
  if (!auth) return c.text("Unauthorized", 401);

  if (auth.kind === "admin") {
    if (!mcpServer.isConnected()) {
      await mcpServer.connect(transport);
    }
    return transport.handleRequest(c as any);
  }

  const groupServer = await createFilteredMcpServer(
    {
      name: `run-flow-requests-remotely-mcp-group-${auth.group.name}`,
      version: "1.0.0",
    },
    new Set(auth.group.tools),
  );
  const groupTransport = new StreamableHTTPTransport();
  await groupServer.connect(groupTransport);
  return groupTransport.handleRequest(c as any);
});

Deno.serve({ port: 7000 }, app.fetch);
