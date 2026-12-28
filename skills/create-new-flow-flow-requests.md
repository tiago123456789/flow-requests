# Skill: Create a New Flow in Flow Requests

**Name:** create-new-flow-flow-requests
**Description:** Reference for AI agents to generate valid Flow Requests automation flows in JSON format, including flows triggered by remote forms. Covers browser and export formats, native node types, expressions, the dual data model, plugins, MCP form tools, and composition patterns.

---

## 1. What is a Flow?

A **flow** is a JSON object that describes an automation workflow. In the browser, users paste or edit a visual graph and save or test it; the UI compiles that graph into execution nodes. `run-flow-request-remotely` and saved/exported flows use the compiled node list, which the **WorkflowEngine** reads as a linked list and executes in order while passing accumulated `state` between nodes.

Saved flows are stored in an IndexedDB database on the client and can be exported/imported as a top-level JSON envelope:

```json
{
  "plugins": [ ... ],
  "flows":   [ ... ]
}
```

- **`plugins`** — list of custom plugin registrations needed by the flows in this file.
- **`flows`** — list of saved flow objects.

### Choose the output format before generating a flow

Before generating a flow, ask the user: **“Will you run this flow in the Flow Requests browser UI, export it, or trigger it from a remote form?”** If the user has already specified the destination or wants a form-triggered automation, do not ask again.

- **Export, not browser or form:** Use the existing export format: a top-level object with `plugins` and `flows` arrays. Put the saved flow object inside `flows`.
- **Yes — paste into the browser flow builder:** Return the clipboard payload directly, with exactly these top-level fields (shown below).
- **A form should trigger the flow:** Generate the saved-flow data and a matching form definition as described in Section 8.1. The flow must be saved remotely before a form can link to it; do not return a browser clipboard payload as if it were already connected to a hosted form.

```json
{
  "name": "My Flow",
  "envData": [],
  "originalWorkflow": {
    "nodes": [
      {
        "id": "1",
        "type": "start",
        "position": { "x": 250, "y": 100 },
        "data": {
          "label": "Start",
          "name": "trigger_start_1",
          "isCustomNode": false
        },
        "width": 115,
        "height": 90,
        "selected": false,
        "positionAbsolute": { "x": 250, "y": 100 },
        "dragging": false
      }
    ],
    "edges": []
  }
}
```

The browser paste handler expects `name`, `envData`, and `originalWorkflow` at the root. Do not wrap this payload in `data`, add a saved-flow `id`, or include a root-level compiled execution list (`nodes` / `data.nodes`). Put the complete visual graph for the requested flow in `originalWorkflow.nodes` and `originalWorkflow.edges`. When the user saves or tests the pasted flow, the browser compiles that graph into execution nodes. Use the requested flow's actual name, settings, IDs, and expressions rather than copying the example values.

If the Flow Requests MCP server is connected, this payload can be tested before saving: pass it as `flow` to `run_unsaved_flow` (add a `plugins` array when it uses plugin nodes). The response has `success`, `failedSteps`, and the `logs` of each step. The flow really runs, so confirm with the user first when it has side effects.

---

## 2. Saved/export flow object (not the browser clipboard payload)

This is the persisted flow-record shape. Export files place it inside the root `flows` array. The browser clipboard payload in Section 1 is intentionally different: it contains only `name`, `envData`, and `originalWorkflow` at the root; the browser builds the execution list from that visual graph when saved or tested.

```json
{
  "id": "1",
  "data": {
    "name": "My Flow Name",
    "triggerEvent": "start",
    "workflowId": "1",
    "contextVariables": [],
    "envData": [],
    "nodes": [ ... ],
    "originalWorkflow": {
      "nodes": [ ... ],
      "edges": [ ... ]
    }
  }
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | Unique identifier for the flow (and within the export file when using the export envelope). Use a number string. |
| `data.name` | string | yes | Human-readable display name shown in the UI sidebar. |
| `data.triggerEvent` | string | no | Usually `"start"` for flows started manually. |
| `data.workflowId` | string | no | Workflow identifier used by some saved flows; usually the same value as `id`. |
| `data.contextVariables` | array | yes | Always `[]` (not used yet). |
| `data.envData` | array | yes | List of environment variable entries `{ key, value }`. |
| `data.nodes` | array | yes | **The execution node list** — what the engine actually runs. |
| `data.originalWorkflow` | object | yes | **The visual graph** — what React Flow renders in the UI. |

### `envData` entry

```json
{ "key": "MY_VAR", "value": "secret" }
```

Reference in expressions: `{{this.state.envData.MY_VAR}}`

---

## 3. Browser canvas graph and saved execution representation

The browser clipboard payload contains the visual canvas graph only. Its `originalWorkflow.nodes` are the React Flow nodes and `originalWorkflow.edges` are their connections. The browser uses this graph to render the canvas, then compiles it into the execution representation when the flow is saved or tested.

Saved/export flow objects contain both representations:

| Representation | Field | Used by |
|---|---|---|
| Execution list | `data.nodes` | WorkflowEngine (runs a saved/exported flow) |
| Visual graph | `data.originalWorkflow` | React Flow (renders a saved/exported flow) |

When generating a saved/export flow, keep both representations synchronized. When generating a browser clipboard payload, provide the visual graph only; do not generate `data.nodes` or wrap the payload in `data`.

---

## 4. Execution node list (`data.nodes` in saved/export flows)

For saved/export flow objects, the engine iterates `data.nodes` sequentially. Each execution node is a plain object:

```json
{
  "type": "<node-type>",
  "name": "<unique-name>",
  "setting": { ... },
  "input": {},
  "output": {}
}
```

- `type` — matches a built-in type (`start`, `api`, `condition`, `loop`, `code`) or a plugin's library name (e.g. `TelegramNode`, `AiAgentNode`).
- `name` — unique snake_case identifier for this node within the flow. Convention: `trigger_<lowercasedtype>_<1-based-position>` (e.g. `trigger_api_2`). Custom labels are allowed (e.g. `get_staff_stores`).
- `setting` — configuration values (see per-node sections below).
- `input` / `output` — always `{}` in stored flows; populated at runtime.

---

## 5. Native node types — execution format

### 5.1 `start`

Always the first node. No settings required.

```json
{
  "type": "start",
  "name": "trigger_start_1",
  "input": {},
  "output": {}
}
```

### 5.2 `api` — HTTP Request

```json
{
  "type": "api",
  "name": "trigger_api_2",
  "setting": {
    "method": "GET",
    "url": "https://api.example.com/resource",
    "headers": [
      { "key": "Authorization", "value": "Bearer {{this.state.envData.TOKEN}}" }
    ],
    "body": [
      { "key": "name", "value": "Alice" }
    ]
  },
  "input": {},
  "output": {}
}
```

| Setting | Type | Description |
|---|---|---|
| `method` | string | `GET`, `POST`, `PUT`, `DELETE` |
| `url` | string | Endpoint URL. Supports `{{ }}` expressions. |
| `headers` | array of `{key, value}` | HTTP headers. Use `[{}]` for none. |
| `body` | array of `{key, value}` | Key-value body pairs (sent as JSON). Use `[{}]` for none. |

**Output:** the API response body is stored flat in `this.state.steps.<name>.output`. If the API returns `{ "todos": [...] }`, access it as `{{this.state.steps.trigger_api_2.output.todos}}`.

### 5.3 `condition`

Branches the flow into `success` or `fail` paths based on a comparison.

```json
{
  "type": "condition",
  "name": "trigger_condition_3",
  "setting": {
    "condition": {
      "left":  { "type": "expression", "value": "{{this.state.steps.trigger_api_2.output.status}}" },
      "right": { "type": "raw",        "value": "200" },
      "operator": "=="
    },
    "success": [ ],
    "fail":    [ ]
  },
  "input": {},
  "output": {}
}
```

`left.type` / `right.type`:
- `"expression"` — the value contains a `this.state...` path.
- `"raw"` — a literal string or number.

Valid operators: `==`, `===`, `!=`, `>`, `<`, `>=`, `<=`

`success` and `fail` are **arrays of execution nodes** (same format as `data.nodes`). Nodes placed inside `success`/`fail` must NOT also appear in the top-level `data.nodes` array.

### 5.4 `loop`

Iterates over an array and runs a sub-list of nodes for each item.

```json
{
  "type": "loop",
  "name": "trigger_loop_3",
  "setting": {
    "source": "{{this.state.steps.trigger_api_2.output.todos}}",
    "nodes": [
      {
        "type": "api",
        "name": "trigger_api_4",
        "setting": {
          "method": "POST",
          "url": "https://webhook.site/my-hook",
          "headers": [{}],
          "body": [
            { "key": "item", "value": "{{this.state.steps.trigger_loop_3.currentItem}}" }
          ]
        },
        "input": {},
        "output": {}
      }
    ]
  },
  "input": {},
  "output": {}
}
```

- `setting.source` — expression resolving to an array.
- `setting.nodes` — nodes to execute **per iteration**.
- `{{this.state.steps.<loopName>.currentItem}}` — the current iteration item.

Nodes inside `setting.nodes` must NOT appear in the top-level `data.nodes` array.

### 5.5 `code`

Executes custom JavaScript. The code field is base64-encoded in the execution node (the UI encodes it before saving).

```json
{
  "type": "code",
  "name": "trigger_code_3",
  "setting": {
    "code": "<base64-encoded JS>",
    "params": null
  },
  "input": {},
  "output": {}
}
```

---

## 6. Plugin nodes — execution format

Plugin nodes use the plugin's **library name** as `type`. The `setting` object contains the plugin's configured property values plus the full `properties` array, `label`, `type`, `description`, `color`, `bgColor`, `borderColor`, `headers`, `body`, and `name` (these extra fields are what the frontend injects when saving a custom node and are needed for the UI to re-render the form).

```json
{
  "type": "TelegramNode",
  "name": "trigger_telegramnode_2",
  "setting": {
    "botToken": "{{this.state.envData.TELEGRAM_BOT_TOKEN}}",
    "chatId":   "{{this.state.envData.TELEGRAM_CHAT_ID}}",
    "message":  "Hello from Flow Requests!",
    "label": "TelegramNode",
    "type": "TelegramNode",
    "description": "Send messages via Telegram Bot API",
    "color": "text-blue-500",
    "bgColor": "bg-blue-50",
    "borderColor": "border-blue-200",
    "headers": [{}],
    "body": [{}],
    "name": "trigger_telegramnode_2",
    "properties": [
      { "label": "Bot Token", "name": "botToken", "type": "text", "required": true, "default": null },
      { "label": "Chat ID",   "name": "chatId",   "type": "text", "required": true, "default": null },
      { "label": "Message",   "name": "message",  "type": "text", "required": true, "default": null }
    ]
  },
  "input": {},
  "output": {}
}
```

---

## 7. Visual graph (`originalWorkflow` in browser clipboard payloads)

The browser clipboard payload's root `originalWorkflow` is what React Flow renders. In saved/export flow objects the same graph is stored at `data.originalWorkflow`. It contains `nodes` (visual) and `edges` (connections). Browser-paste flows are built from these visual nodes and edges; the UI compiles their settings into execution nodes when saved or tested.

### Visual node

```json
{
  "id": "2",
  "type": "api",
  "position": { "x": 250, "y": 250 },
  "data": {
    "label": "API",
    "name": "trigger_api_2",
    "endpoint": "https://api.example.com/resource",
    "method": "GET",
    "headers": [{}],
    "body": [{}],
    "type": "api",
    "description": "Make HTTP requests to external APIs",
    "color": "text-green-500",
    "bgColor": "bg-green-50",
    "borderColor": "border-green-200"
  },
  "width": 265,
  "height": 90,
  "selected": false,
  "positionAbsolute": { "x": 250, "y": 250 },
  "dragging": false
}
```

**Default sizes by type:**

| Type | width | height |
|---|---|---|
| start | 115 | 90 |
| api | 265 | 90 |
| condition | 265 | 90 |
| loop | 332 | 114 |
| Plugin nodes | 153 | 66 |

**Position layout guide:** Start at `{ x: 250, y: 100 }` for the Start node and increment `y` by ~150 for each subsequent node.

```
Start  -> y: 100
Node 2 -> y: 250
Node 3 -> y: 400
Node 4 -> y: 550
```

### Visual node `data` by type

**start:**
```json
{ "label": "Start", "name": "trigger_start_1" }
```

**api:**
```json
{
  "label": "API", "name": "trigger_api_2",
  "endpoint": "https://api.example.com/resource",
  "method": "GET", "headers": [{}], "body": [{}],
  "type": "api", "description": "Make HTTP requests to external APIs",
  "color": "text-green-500", "bgColor": "bg-green-50", "borderColor": "border-green-200"
}
```

**condition:**
```json
{
  "label": "Condition", "name": "trigger_condition_3",
  "condition": {
    "left": "{{this.state.steps.trigger_api_2.output.status}}",
    "operator": "==",
    "right": "200"
  },
  "trueLabel": "True", "falseLabel": "False",
  "type": "condition", "description": "Condition node",
  "color": "text-yellow-500", "bgColor": "bg-yellow-50", "borderColor": "border-yellow-200"
}
```

**loop:**
```json
{
  "label": "Loop", "name": "trigger_loop_3",
  "source": "{{this.state.steps.trigger_api_2.output.todos}}",
  "type": "loop", "description": "Execute actions multiple times over a list",
  "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
  "headers": [{}], "body": [{}]
}
```

**Plugin node (e.g. TelegramNode):**
```json
{
  "label": "TelegramNode", "name": "trigger_telegramnode_2", "type": "TelegramNode",
  "botToken": "{{this.state.envData.TELEGRAM_BOT_TOKEN}}",
  "chatId":   "{{this.state.envData.TELEGRAM_CHAT_ID}}",
  "message":  "Hello!",
  "description": "Send messages via Telegram Bot API",
  "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
  "headers": [{}], "body": [{}],
  "properties": [
    { "label": "Bot Token", "name": "botToken", "type": "text", "required": true, "default": null },
    { "label": "Chat ID",   "name": "chatId",   "type": "text", "required": true, "default": null },
    { "label": "Message",   "name": "message",  "type": "text", "required": true, "default": null }
  ]
}
```

### Edges

Standard edge:
```json
{
  "source": "1",
  "sourceHandle": null,
  "target": "2",
  "targetHandle": null,
  "id": "reactflow__edge-1-2"
}
```

Edge `id` format: `reactflow__edge-<sourceId>-<targetId>`

**Special edges:**

Loop body edge (loop node to its first child):
```json
{
  "source": "3", "sourceHandle": "loop",
  "target": "4", "targetHandle": null,
  "parentId": "3", "pathCondition": "loop",
  "id": "reactflow__edge-3loop-4"
}
```

Condition success edge:
```json
{
  "source": "3", "sourceHandle": "true",
  "target": "4", "targetHandle": null,
  "parentId": "3", "pathCondition": "true",
  "id": "reactflow__edge-3true-4"
}
```

Condition fail edge:
```json
{
  "source": "3", "sourceHandle": "false",
  "target": "5", "targetHandle": null,
  "parentId": "3", "pathCondition": "false",
  "id": "reactflow__edge-3false-5"
}
```

---

## 8. Expression syntax

All string values in `setting` fields support `{{ }}` template expressions. The engine resolves them via `eval()` against the live workflow `this.state`.

### State context paths

| Expression | What it resolves to |
|---|---|
| `{{this.state.steps.<nodeName>.output.<field>}}` | A field from a previous node's output |
| `{{this.state.steps.<nodeName>.output}}` | The entire output of a previous node |
| `{{this.state.steps.<loopName>.currentItem}}` | Current loop iteration item |
| `{{this.state.envData.<KEY>}}` | Environment variable |
| `$credential.<KEY>` or `{{$credential.<KEY>}}` | Shared credential saved on the remote runner (remote runs only) |
| `{{this.state.request.body}}` | Incoming request body |
| `{{this.state.request.body.<field>}}` | A specific field from the request body |
| `{{this.state.request.headers.<name>}}` | A request header |
| `{{this.state.request.query.<param>}}` | A query string parameter |
| `{{this.state.faker.internet.email()}}` | Faker.js generated value |

**Syntax notes:**
- Always use the `this.state.` prefix, except for `$credential.<KEY>`. This is the canonical form used in all existing flows.
- `$credential.<KEY>` can be embedded in strings: `"Bearer $credential.OPENAI_TOKEN"`. Call the `list_credentials` MCP tool to see the available keys. Flows that must run in the browser need `envData` instead.
- Expressions can be embedded in strings: `"Bearer {{this.state.envData.TOKEN}}"`.
- If the resolved value is an object, it is JSON-stringified automatically.
- Deep bracket access works: `{{this.state.steps.myNode.output.data.choices[0].message.content}}`

### Faker.js categories available

`faker.person`, `faker.internet`, `faker.location`, `faker.company`, `faker.finance`, `faker.date`, `faker.lorem`, `faker.phone`, `faker.image`, `faker.animal`, `faker.vehicle`, `faker.commerce`, `faker.database`, `faker.music`, `faker.system`, `faker.science`, `faker.airline`, `faker.color`, `faker.git`, `faker.hacker`, `faker.helpers`, `faker.datatype`, `faker.random`, `faker.string`, `faker.number`.

### 8.1 Build a remote form that triggers a flow

The Flow Builder in the frontend creates a server-hosted form linked to a saved flow request. The remote runner renders the form at `/forms-render/:formId`; submitting it posts the entered values to `/forms-submit/:formId`, validates them, and executes the linked flow. This is a remote flow execution feature, not the browser-only legacy `/forms?hash=...` page.

#### Connect form fields to flow inputs

Each form input's `name` is the key the automation reads from the incoming request body. Use the exact same spelling in the expression:

```json
{
  "type": "api",
  "name": "submit_request",
  "setting": {
    "method": "POST",
    "url": "https://api.example.com/requests",
    "headers": [{ "key": "Content-Type", "value": "application/json" }],
    "body": [
      { "key": "email", "value": "{{this.state.request.body.email}}" },
      { "key": "details", "value": "{{this.state.request.body.details}}" }
    ]
  },
  "input": {},
  "output": {}
}
```

The runner supplies the request context as `{ headers, body, query }`; form values are under `this.state.request.body.<fieldName>`. Non-file field values are strings. A file field is submitted as a Base64 data URL, or `null` when no file is selected. Do not use form fields to collect API keys, passwords for automation services, or other flow secrets; keep those values in the flow's `envData` and reference them with `{{this.state.envData.KEY}}`.

#### Form definition

The form `data` object must contain a non-empty `title`, `buttonText`, and non-empty `inputs` array. Supported types are `text`, `number`, `email`, `password`, `date`, `time`, `file`, and `select`. Each input needs a unique, non-empty `name`, a non-empty `label`, and a supported `type`; `required` is optional. Select inputs need one or more `{ "label": "...", "value": "..." }` options with non-empty values. The optional form `description` is separate from `data` and is limited to 150 characters.

Example form data:

```json
{
  "title": "Request access",
  "buttonText": "Send request",
  "inputs": [
    { "label": "Work email", "name": "email", "type": "email", "required": true },
    { "label": "Details", "name": "details", "type": "text", "required": true },
    {
      "label": "Access level",
      "name": "accessLevel",
      "type": "select",
      "required": true,
      "options": [
        { "label": "Read only", "value": "read" },
        { "label": "Edit", "value": "edit" }
      ]
    }
  ]
}
```

#### Save and link the form using MCP

Use the MCP tools in this order:

1. Save the flow request with `save_flow_request`, passing its name and flow data (including `plugins` and `flow.data.nodes` / `flow.data.envData`). Use the returned flow request UUID.
2. Call `create_form_flow` with `flowId` set to that UUID, the form `data` object above, and an optional `description`. The tool validates the fields and verifies the saved flow exists.
3. Share the returned relative `render_url` (for example, `/forms-render/<form-uuid>`) using the remote runner's base URL. The link is only known after the form is created; do not invent an ID or URL.

`get_form_flows` lists existing form definitions, linked flow IDs/names, and `render_url` (a full URL when the runner sets the optional `BACKEND_APPLICATION_BASE_URL` env, otherwise a relative path). `delete_form_flow` takes a form UUID as `id` and removes only the form; its linked flow request remains. These are admin MCP tools by default. An MCP group can use them only when the admin includes their tool names in that group's allowed tools.

The frontend Form Builder performs the same association: it saves the selected workflow and its plugin registrations, then creates a form referencing the returned `flow_request_id`. Frontend form management and the HTTP management endpoints require the remote runner's admin API key. MCP form tools are available to the admin MCP client and to groups that have been granted the individual tool names. Public rendering and submission do not require the admin key. MCP-generated forms are stored in the same `forms_flows` table and use the same validation and runtime path.

---

## 9. Plugin registration (`plugins` array)

If a flow uses plugin nodes, the export envelope must include plugin registration entries:

```json
{
  "plugins": [
    {
      "enabled": true,
      "libraryName": "TelegramNode",
      "url": "https://unpkg.com/telegram-plugin-flow-requests@1.0.2/dist/bundle.js"
    }
  ],
  "flows": [ ... ]
}
```

### Discovering what a plugin does — `skill.md`

Every published Flow Requests plugin has a `skill.md` file alongside its bundle. This file is the authoritative reference for an AI agent: it describes the plugin's purpose, all node properties, the output shape, expression references, and usage examples.

**URL pattern to fetch a plugin's `skill.md`:**

Replace `/dist/bundle.js` at the end of the bundle URL with `/skill.md`:

```
Bundle URL:   https://unpkg.com/<package>@<version>/dist/bundle.js
skill.md URL: https://unpkg.com/<package>@<version>/skill.md
```

**Example — Telegram plugin:**

```
Bundle:    https://unpkg.com/telegram-plugin-flow-requests@2.0.0/dist/bundle.js
skill.md:  https://unpkg.com/telegram-plugin-flow-requests@2.0.0/skill.md
```

**When to fetch `skill.md`:**

Before wiring a plugin node into a flow, always fetch the plugin's `skill.md` to confirm:
- The exact property names to use in `setting`.
- The output shape (what keys are available in `this.state.steps.<name>.output`).
- Any constraints (rate limits, required env vars, server-only operations, etc.).

### Discovering available plugins

Before generating a flow that could use a plugin, fetch the current plugin catalog:

```
https://raw.githubusercontent.com/tiago123456789/flow-requests/refs/heads/master/plugins_available.md
```

Use the catalog to discover available plugins and their current bundle and `skill.md` URLs. Select a plugin that fits the user's task, then fetch its linked `skill.md` and follow it for the node's exact `libraryName`, settings, and output shape. Use the catalog's bundle URL in the export envelope's `plugins` array; do not rely on remembered plugin versions or invent URLs. The template entry is an unpublished starter and cannot be installed as a plugin.

Always use the exact `libraryName` from the plugin's `skill.md` as the node `type`. The `telegram` type (lowercase) is a legacy alias found in older flows; use `TelegramNode` in new flows.

---

## 10. Built-in `CodeNode` plugin (type: `CodeNode`)

The CodeNode plugin runs JavaScript in a `node:vm` sandbox and accepts a `data` field whose values support `{{ }}` expressions.

```json
{
  "type": "CodeNode",
  "name": "trigger_codenode_3",
  "setting": {
    "code": "todos.filter(item => item.completed == true)",
    "data": "{ \"todos\": {{this.state.steps.trigger_api_2.output.todos}} }",
    "label": "CodeNode", "type": "CodeNode",
    "description": "Execute custom JavaScript against the provided data in an isolated node:vm sandbox",
    "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
    "headers": [{}], "body": [{}],
    "name": "trigger_codenode_3",
    "properties": [
      { "label": "Code",        "name": "code", "type": "code-editor", "required": true,  "default": null },
      { "label": "Data (JSON)", "name": "data", "type": "json-editor", "required": false, "default": null }
    ]
  },
  "input": {},
  "output": {}
}
```

- `code` — raw JavaScript expression evaluated in the sandbox context. Its property type is `code-editor`, which renders as a large code box with syntax highlighting.
- `data` — a JSON string whose values support `{{ }}` expressions. The keys become local variables accessible in `code`. Its property type is `json-editor`, which renders as a JSON box that warns about invalid syntax.

---

## 11. Complete minimal saved/export flow template

This template is for the non-browser export format. It is not the browser clipboard payload; use the root-level `name`, `envData`, and `originalWorkflow` structure from Section 1 when the user will paste into the browser. The worked examples below also show the saved/export representation so their execution-node settings are explicit.

```json
{
  "plugins": [],
  "flows": [
    {
      "id": "1",
      "data": {
        "name": "My Flow",
        "contextVariables": [],
        "envData": [],
        "nodes": [
          {
            "type": "start",
            "name": "trigger_start_1",
            "input": {},
            "output": {}
          }
        ],
        "originalWorkflow": {
          "nodes": [
            {
              "id": "1",
              "type": "start",
              "position": { "x": 250, "y": 100 },
              "data": { "label": "Start", "name": "trigger_start_1" },
              "width": 115, "height": 90,
              "selected": false,
              "positionAbsolute": { "x": 250, "y": 100 },
              "dragging": false
            }
          ],
          "edges": []
        }
      }
    }
  ]
}
```

---

## 12. Worked examples

Examples A–D below use the saved/export representation to show the compiled execution settings alongside the visual graph. For browser paste, use the corresponding visual-node `data` and edge structures, and return only the clipboard payload from Section 1.

### Example A — Saved/export flow: simple GET then loop-forward each item

```json
{
  "plugins": [],
  "flows": [
    {
      "id": "1",
      "data": {
        "name": "Forward todos to webhook",
        "contextVariables": [],
        "envData": [],
        "nodes": [
          { "type": "start", "name": "trigger_start_1", "input": {}, "output": {} },
          {
            "type": "api", "name": "trigger_api_2",
            "setting": {
              "method": "GET", "url": "https://dummyjson.com/todos?limit=5",
              "headers": [{}], "body": [{}]
            },
            "input": {}, "output": {}
          },
          {
            "type": "loop", "name": "trigger_loop_3",
            "setting": {
              "source": "{{this.state.steps.trigger_api_2.output.todos}}",
              "nodes": [
                {
                  "type": "api", "name": "trigger_api_4",
                  "setting": {
                    "method": "POST", "url": "https://webhook.site/my-hook",
                    "headers": [{}],
                    "body": [{ "key": "todo", "value": "{{this.state.steps.trigger_loop_3.currentItem}}" }]
                  },
                  "input": {}, "output": {}
                }
              ]
            },
            "input": {}, "output": {}
          }
        ],
        "originalWorkflow": {
          "nodes": [
            {
              "id": "1", "type": "start",
              "position": { "x": 250, "y": 100 },
              "data": { "label": "Start", "name": "trigger_start_1" },
              "width": 115, "height": 90, "selected": false, "positionAbsolute": { "x": 250, "y": 100 }, "dragging": false
            },
            {
              "id": "2", "type": "api",
              "position": { "x": 150, "y": 250 },
              "data": {
                "label": "API", "name": "trigger_api_2",
                "endpoint": "https://dummyjson.com/todos?limit=5",
                "method": "GET", "headers": [{}], "body": [{}],
                "type": "api", "description": "Make HTTP requests to external APIs",
                "color": "text-green-500", "bgColor": "bg-green-50", "borderColor": "border-green-200"
              },
              "width": 265, "height": 90, "selected": false, "positionAbsolute": { "x": 150, "y": 250 }, "dragging": false
            },
            {
              "id": "3", "type": "loop",
              "position": { "x": 120, "y": 400 },
              "data": {
                "label": "Loop", "name": "trigger_loop_3",
                "source": "{{this.state.steps.trigger_api_2.output.todos}}",
                "type": "loop", "description": "Execute actions multiple times over a list",
                "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
                "headers": [{}], "body": [{}]
              },
              "width": 332, "height": 114, "selected": false, "positionAbsolute": { "x": 120, "y": 400 }, "dragging": false
            },
            {
              "id": "4", "type": "api",
              "position": { "x": 150, "y": 565 },
              "data": {
                "label": "API", "name": "trigger_api_4",
                "endpoint": "https://webhook.site/my-hook",
                "method": "POST", "headers": [{}],
                "body": [{ "key": "todo", "value": "{{this.state.steps.trigger_loop_3.currentItem}}" }],
                "type": "api", "description": "Make HTTP requests to external APIs",
                "color": "text-green-500", "bgColor": "bg-green-50", "borderColor": "border-green-200"
              },
              "width": 265, "height": 90, "selected": false, "positionAbsolute": { "x": 150, "y": 565 }, "dragging": false
            }
          ],
          "edges": [
            { "source": "1", "sourceHandle": null, "target": "2", "targetHandle": null, "id": "reactflow__edge-1-2" },
            { "source": "2", "sourceHandle": null, "target": "3", "targetHandle": null, "id": "reactflow__edge-2-3" },
            { "source": "3", "sourceHandle": "loop", "target": "4", "targetHandle": null, "parentId": "3", "pathCondition": "loop", "id": "reactflow__edge-3loop-4" }
          ]
        }
      }
    }
  ]
}
```

### Example B — Webhook trigger then AI agent then Telegram reply

```json
{
  "plugins": [
    { "enabled": true, "libraryName": "AiAgentNode", "url": "https://unpkg.com/ai-agent-plugin-flow-request@1.1.0/dist/bundle.js" },
    { "enabled": true, "libraryName": "TelegramNode", "url": "https://unpkg.com/telegram-plugin-flow-requests@1.0.2/dist/bundle.js" }
  ],
  "flows": [
    {
      "id": "1",
      "data": {
        "name": "AI chatbot via Telegram",
        "contextVariables": [],
        "envData": [
          { "key": "OPENROUTER_TOKEN", "value": "" },
          { "key": "TELEGRAM_BOT_TOKEN", "value": "" },
          { "key": "TELEGRAM_CHAT_ID", "value": "" }
        ],
        "nodes": [
          { "type": "start", "name": "trigger_start_1", "input": {}, "output": {} },
          {
            "type": "AiAgentNode", "name": "trigger_aiagentnode_2",
            "setting": {
              "token": "{{this.state.envData.OPENROUTER_TOKEN}}",
              "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
              "systemPrompt": "You are a helpful assistant.",
              "userPrompt": "{{this.state.request.body.message}}",
              "label": "AiAgentNode", "type": "AiAgentNode",
              "description": "AI Agent plugin using OpenRouter API",
              "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
              "headers": [{}], "body": [{}],
              "name": "trigger_aiagentnode_2",
              "properties": [
                { "label": "OpenRouter API Token", "name": "token",        "type": "text",     "required": true,  "default": null },
                { "label": "LLM Model",            "name": "model",        "type": "text",     "required": true,  "default": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free" },
                { "label": "System Prompt",        "name": "systemPrompt", "type": "textarea", "required": true,  "default": null },
                { "label": "User Prompt",          "name": "userPrompt",   "type": "textarea", "required": true,  "default": null }
              ]
            },
            "input": {}, "output": {}
          },
          {
            "type": "TelegramNode", "name": "trigger_telegramnode_3",
            "setting": {
              "botToken": "{{this.state.envData.TELEGRAM_BOT_TOKEN}}",
              "chatId":   "{{this.state.envData.TELEGRAM_CHAT_ID}}",
              "message":  "{{this.state.steps.trigger_aiagentnode_2.output.data.choices[0].message.content}}",
              "label": "TelegramNode", "type": "TelegramNode",
              "description": "Send messages via Telegram Bot API",
              "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
              "headers": [{}], "body": [{}],
              "name": "trigger_telegramnode_3",
              "properties": [
                { "label": "Bot Token", "name": "botToken", "type": "text", "required": true, "default": null },
                { "label": "Chat ID",   "name": "chatId",   "type": "text", "required": true, "default": null },
                { "label": "Message",   "name": "message",  "type": "text", "required": true, "default": null }
              ]
            },
            "input": {}, "output": {}
          }
        ],
        "originalWorkflow": {
          "nodes": [
            {
              "id": "1", "type": "start",
              "position": { "x": 250, "y": 100 },
              "data": { "label": "Start", "name": "trigger_start_1" },
              "width": 115, "height": 90, "selected": false, "positionAbsolute": { "x": 250, "y": 100 }, "dragging": false
            },
            {
              "id": "2", "type": "AiAgentNode",
              "position": { "x": 236, "y": 250 },
              "data": {
                "label": "AiAgentNode", "name": "trigger_aiagentnode_2", "type": "AiAgentNode",
                "token": "{{this.state.envData.OPENROUTER_TOKEN}}",
                "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
                "systemPrompt": "You are a helpful assistant.",
                "userPrompt": "{{this.state.request.body.message}}",
                "description": "AI Agent plugin using OpenRouter API",
                "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
                "headers": [{}], "body": [{}],
                "properties": [
                  { "label": "OpenRouter API Token", "name": "token",        "type": "text",     "required": true, "default": null },
                  { "label": "LLM Model",            "name": "model",        "type": "text",     "required": true, "default": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free" },
                  { "label": "System Prompt",        "name": "systemPrompt", "type": "textarea", "required": true, "default": null },
                  { "label": "User Prompt",          "name": "userPrompt",   "type": "textarea", "required": true, "default": null }
                ]
              },
              "width": 153, "height": 66, "selected": false, "positionAbsolute": { "x": 236, "y": 250 }, "dragging": false
            },
            {
              "id": "3", "type": "TelegramNode",
              "position": { "x": 250, "y": 400 },
              "data": {
                "label": "TelegramNode", "name": "trigger_telegramnode_3", "type": "TelegramNode",
                "botToken": "{{this.state.envData.TELEGRAM_BOT_TOKEN}}",
                "chatId":   "{{this.state.envData.TELEGRAM_CHAT_ID}}",
                "message":  "{{this.state.steps.trigger_aiagentnode_2.output.data.choices[0].message.content}}",
                "description": "Send messages via Telegram Bot API",
                "color": "text-blue-500", "bgColor": "bg-blue-50", "borderColor": "border-blue-200",
                "headers": [{}], "body": [{}],
                "properties": [
                  { "label": "Bot Token", "name": "botToken", "type": "text", "required": true, "default": null },
                  { "label": "Chat ID",   "name": "chatId",   "type": "text", "required": true, "default": null },
                  { "label": "Message",   "name": "message",  "type": "text", "required": true, "default": null }
                ]
              },
              "width": 133, "height": 66, "selected": false, "positionAbsolute": { "x": 250, "y": 400 }, "dragging": false
            }
          ],
          "edges": [
            { "source": "1", "sourceHandle": null, "target": "2", "targetHandle": null, "id": "reactflow__edge-1-2" },
            { "source": "2", "sourceHandle": null, "target": "3", "targetHandle": null, "id": "reactflow__edge-2-3" }
          ]
        }
      }
    }
  ]
}
```

### Example C — Authenticate then use token in next request

Execution nodes (the pattern for chained auth flows):

```json
[
  { "type": "start", "name": "trigger_start_1", "input": {}, "output": {} },
  {
    "type": "api", "name": "trigger_api_2",
    "setting": {
      "method": "POST",
      "url": "https://api.example.com/auth",
      "headers": [{}],
      "body": [
        { "key": "email",    "value": "{{this.state.request.body.email}}" },
        { "key": "password", "value": "{{this.state.request.body.password}}" }
      ]
    },
    "input": {}, "output": {}
  },
  {
    "type": "api", "name": "trigger_api_3",
    "setting": {
      "method": "GET",
      "url": "https://api.example.com/users",
      "headers": [
        { "key": "Authorization", "value": "Bearer {{this.state.steps.trigger_api_2.output.token}}" }
      ],
      "body": [{}]
    },
    "input": {}, "output": {}
  }
]
```

### Example D — Condition branch on API response

Execution nodes:

```json
[
  { "type": "start", "name": "trigger_start_1", "input": {}, "output": {} },
  {
    "type": "api", "name": "trigger_api_2",
    "setting": { "method": "GET", "url": "https://api.example.com/status", "headers": [{}], "body": [{}] },
    "input": {}, "output": {}
  },
  {
    "type": "condition", "name": "trigger_condition_3",
    "setting": {
      "condition": {
        "left":  { "type": "expression", "value": "{{this.state.steps.trigger_api_2.output.status}}" },
        "right": { "type": "raw",        "value": "ok" },
        "operator": "=="
      },
      "success": [
        {
          "type": "api", "name": "trigger_api_4",
          "setting": { "method": "POST", "url": "https://webhook.site/success", "headers": [{}], "body": [{ "key": "status", "value": "healthy" }] },
          "input": {}, "output": {}
        }
      ],
      "fail": [
        {
          "type": "api", "name": "trigger_api_5",
          "setting": { "method": "POST", "url": "https://webhook.site/alert", "headers": [{}], "body": [{ "key": "status", "value": "down" }] },
          "input": {}, "output": {}
        }
      ]
    },
    "input": {}, "output": {}
  }
]
```

---

## 13. Common mistakes to avoid

| Mistake | Correct behaviour |
|---|---|
| Using `step.nodeName` instead of `steps.nodeName` | Always `this.state.steps.<name>` |
| Forgetting `this.state.` prefix in expressions | All state paths start with `this.state.` |
| Omitting `input: {}` and `output: {}` from saved/export execution nodes | Always include them, even empty |
| Node `name` in saved/export execution list does not match `data.name` in visual node | Both must be identical |
| Placing loop/condition children in top-level saved/export `data.nodes` | Children go inside `setting.nodes` / `setting.success` / `setting.fail` only |
| Not registering a plugin in `plugins` when using the export envelope | Every plugin `type` used in an export-envelope flow needs a matching `plugins` entry |
| Forgetting `properties` in a saved/export plugin `setting` | Plugin nodes need the full `properties` array in `setting` for the UI to re-render the form |
| Not syncing `data.nodes` and `data.originalWorkflow` in a saved/export flow | Both representations must describe the same flow |
| Wrong edge `id` format | Format: `reactflow__edge-<sourceId>-<targetId>` |
| Hardcoding tokens, passwords, DB URLs | For remote flows, reference a saved credential with `$credential.KEY`; otherwise store the value in `envData` and use `{{this.state.envData.KEY}}` |
| Missing `"body": [{}]` and `"headers": [{}]` in saved/export plugin settings | Always include them even when empty |

---

## 14. Checklist before delivering a generated flow

- [ ] Ask whether the user wants browser paste, an export, or a remote form trigger unless they already specified the destination.
- [ ] For a form-triggered automation, generate a saved remote flow plus a form definition; do not present a browser clipboard payload as a hosted form.
- [ ] Every form input name matches the corresponding `this.state.request.body.<fieldName>` expression in the flow.
- [ ] Form data has a title, button text, valid unique inputs, supported types, and valid select options; keep an optional description at or below 150 characters.
- [ ] Save the flow request first and use its returned UUID as `flowId` when calling `create_form_flow`; return only the actual render URL produced by the tool.
- [ ] `get_form_flows` is used to inspect saved form links and associations; `delete_form_flow` receives the form UUID and does not delete the linked flow.
- [ ] For browser paste, return exactly the root-level `name`, `envData`, and `originalWorkflow` fields; do not include the saved-flow `id`, a `data` wrapper, or compiled `nodes` list.
- [ ] For non-browser export, use the top-level `plugins` / `flows` envelope and include the saved flow's execution list and visual graph.
- [ ] In saved/export flows, `data.nodes` starts with a `start` node as the first entry.
- [ ] Every node has a unique `name` within the flow.
- [ ] Every expression uses the `this.state.` prefix inside `{{ }}`, except `$credential.<KEY>`.
- [ ] In saved/export execution lists, loop children are only in `setting.nodes`, not in top-level `data.nodes`; condition children are only in `setting.success`/`setting.fail`.
- [ ] The visual graph has a node for every step, including loop/condition children, with edges that encode the normal, loop, true, and false paths.
- [ ] Every edge has the correct `id` format.
- [ ] For export-envelope output, every plugin type used has a matching entry in the root `plugins` array.
- [ ] Sensitive values are in credentials or `envData`, not hardcoded.
- [ ] `input: {}` and `output: {}` are present on every execution node in saved/export flows.
- [ ] Plugin execution nodes include `properties`, `label`, `type`, `description`, `color`, `bgColor`, `borderColor`, `headers`, `body`, and `name` inside `setting`; browser clipboard plugin nodes use the corresponding visual-node `data` shape.
- [ ] Node positions in `originalWorkflow` follow the vertical layout guide (y increments of ~150).
