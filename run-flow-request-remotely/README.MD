# Run Flow Requests Remotely

`run-flow-request-remotely` is the Deno service that runs Flow Requests workflows outside the frontend. It exposes HTTP endpoints for executing and managing saved flows, and an MCP server that lets MCP-compatible AI clients manage and run those flows as tools.

The service executes built-in workflow nodes (such as HTTP requests, conditions, loops, and code), supports custom nodes/plugins, and stores flow requests and MCP tool definitions in PostgreSQL.

## Requirements

- Docker
- A PostgreSQL database reachable from the container

## Configuration

Set these environment variables when starting the container:

| Variable | Description |
| --- | --- |
| `API_KEY` | Admin key required for protected HTTP routes and full access to the MCP endpoint. Send it in the `api-key` request header. |
| `MCP_TOKEN_SECRET` | Secret used to sign MCP group JWTs. Defaults to `API_KEY` when omitted. Changing it invalidates all existing group tokens. |
| `DB_URL` | PostgreSQL connection URL used to store flow requests, MCP flow definitions, and MCP groups. |
| `ENCRYPT_KEY` | Required 32-byte AES-256 key encoded as 64 hexadecimal characters. Encrypts saved flow data and environment values at rest. Keep this key stable and private; losing or changing it makes encrypted flows unreadable. |
| `QUEUE_DB_URL` | Optional PostgreSQL connection URL used by BullMQ for scheduler and scheduled-flow queues. Set it to enable scheduled-flow processing; it may point to the same database as `DB_URL`. |
| `WEBHOOK_MODE` | Set to `true` to enable the webhook execution route. Defaults to `false`. |
| `BACKEND_APPLICATION_BASE_URL` | Optional public base URL of this backend, for example `https://api.example.com`. When set, the `get_form_flows` MCP tool returns full form URLs in `render_url`; otherwise it returns relative paths. |

The `.env` file is excluded from the Docker build context. Provide configuration to the running container rather than relying on a local `.env` file.

Generate an encryption key with:

```bash
openssl rand -hex 32
```

Store the output in your deployment's secret manager and provide it as `ENCRYPT_KEY` when starting the runner. The service validates the key at startup. Do not commit the key or change it without first re-encrypting all saved flows.

## Build the Docker image

From the repository root, build the image using the service directory as the build context:

```bash
docker build -t flow-requests-remote:local ./run-flow-request-remotely
```

## Run the Docker image

Provide the configuration values and publish port `7000`:

```bash
docker run --rm \
  --name flow-requests-remote \
  -p 7000:7000 \
  -e API_KEY='replace-with-a-secret-key' \
  -e MCP_TOKEN_SECRET='replace-with-a-separate-signing-secret' \
  -e ENCRYPT_KEY='replace-with-the-64-character-hex-key' \
  -e DB_URL='postgres://user:password@host:5432/database' \
  -e WEBHOOK_MODE='false' \
  -e BACKEND_APPLICATION_BASE_URL='http://localhost:7000' \
  flow-requests-remote:local
```

Scheduled-flow processing is optional. To enable it, add `-e QUEUE_DB_URL='postgres://user:password@host:5432/database'` to the `docker run` command. When `QUEUE_DB_URL` is unset, the API starts normally but does not start scheduler or scheduled-flow queue workers.

The application listens on port `7000`. The Dockerfile currently declares `EXPOSE 8000`, so publish `7000` explicitly as shown rather than relying on the image's exposed-port metadata.

Check that the service is running:

```bash
curl http://localhost:7000/health
```

The health route does not require an API key. Other HTTP routes and the MCP endpoint require the configured key. For example, list registered MCP flows with:

```bash
curl -H 'api-key: replace-with-a-secret-key' \
  'http://localhost:7000/mcp-flows?page=1&limit=20'
```

## MCP server

Connect an MCP-compatible client to the Streamable HTTP endpoint `http://localhost:7000/mcp` and configure it to send the `api-key` header (or `api-key` query parameter) with either the admin `API_KEY` or an MCP group token. The admin key exposes every registered tool; an `mg_...` group token exposes only that group's selected tools.

MCP group tokens are signed JWTs with a one-year expiration and are stored in PostgreSQL so they can be revoked by resetting the group token or deleting the group.

### Connect from OpenCode

OpenCode can connect to the remote runner as a remote MCP server:

1. Make sure the Docker host is reachable from the computer running OpenCode on port `7000`.
2. Start the OpenCode MCP setup command:

   ```bash
   opencode mcp add
   ```

3. Enter a name for the server, such as `flow-requests`, and choose **Remote** as the connection type.
4. Enter the server URL below, replacing the host and API key with the values for your deployment:

   ```text
   http://ip_or_domain_where_docker_running:7000/mcp?api-key=value_from_api_key
   ```

   For example, if OpenCode runs on the same computer as Docker, use `localhost` as the host. The `api-key` value must match the `API_KEY` environment variable configured for the container.

Once connected, OpenCode can use the remote runner's built-in tools and any dynamic tools registered for saved flows.

### Built-in tools

| Tool | What it does |
| --- | --- |
| `get_flow_created` | Returns the saved flow-request records. |
| `get_webhooks` | Returns the stored flow-request records exposed by the webhook listing tool. |
| `run_flow_request` | Runs a saved flow request by ID using the provided input body. |
| `run_unsaved_flow` | Runs a flow from its JSON (`flow`: the JSON copied from the flow builder, plus optional `plugins`; optional `body`: JSON request body that simulates an HTTP trigger, read in the flow as `{{this.state.request.body.<field>}}`) without saving it. Returns `success`, `failedSteps`, the flow, and the logs of each step. Side effects such as HTTP requests really happen. |
| `save_flow_request` | Saves a flow request, or updates the existing request with the same name. |
| `save_flow_request_as_tool` | Creates a flow request and registers it as a dynamic MCP tool with a name, description, and input schema. |
| `update_flow_request_as_tool` | Updates a saved flow request and syncs its associated dynamic MCP tool. |
| `delete_flow_request` | Deletes a flow request, removes its associated MCP flow records, and syncs dynamic tools. |
| `duplicate_flow_request` | Duplicates a flow request (`flowId`, `name`): creates a new flow request with the same flow, plugins, description and input schema under the given name. Fails if the name is already used. Schedules, forms and MCP tools are not copied. |
| `get_flow_request_logs` | Returns the last 10 executions of a flow request, ordered by `executed_at` descending. |
| `get_form_flows` | Lists saved forms with their form data, linked flow IDs/names, and public render paths. |
| `create_form_flow` | Creates a form from its JSON data and links submissions to an existing flow request UUID. Returns the form ID and relative render URL. |
| `delete_form_flow` | Deletes a form by its UUID without deleting its linked flow request. |
| `get_scheduled_flows` | Lists scheduled flows with their linked flow names, cron expressions, and next execution times. |
| `create_scheduled_flow` | Schedules an existing flow request using `flowId` (UUID) and `cronExpression` (evaluated in UTC). |
| `delete_scheduled_flow` | Deletes a scheduled flow using its positive integer schedule ID. |
| `refresh_mcp_tools` | Reloads dynamic tools from the database. Use this after creating or updating MCP flows through the HTTP API. |
| `list_mcp_flows` | Lists registered MCP flows and imported proxy tools, with optional `server_name` and `name` filters. |
| `list_mcp_groups` | Lists the MCP groups with their names and selected tools. |
| `revoke_mcp_group_token` | Replaces a group's `mg_...` token so the previous token stops working immediately. |
| `delete_mcp_group` | Deletes an MCP group by ID; its token stops working immediately. |
| `duplicate_mcp_group` | Duplicates an MCP group (`mcpGroupId`, `name`): creates a new group with the same tools and a newly generated `mg_...` token. Tools that no longer exist are skipped. Requires the admin API key. |
| `register_mcp_server` | Connects to a third-party MCP server and imports its tools as proxy entries. Supports `http`, `stdio`, and `open-api` transports; returns an error if the server exposes no tools. |
| `list_mcp_tools` | Lists available MCP tools (built-in and dynamic), optionally filtered by `server_name` or tool `name` (case-insensitive substring). Requires the admin API key. |
| `get_skills_info` | Returns a short text describing the Flow Requests skills (guides for AI agents) with the remote link to download each one. Takes no parameters. |
| `list_credentials` | Lists the names and descriptions of the saved credentials, never their values. Takes no parameters. |
| `create_mcp_group` | Creates an MCP group with selected tools and returns its new `mg_...` token. A group token can only create groups using tools available to that group. |

The `register_mcp_server` tool's `open-api` transport accepts an OpenAPI/Swagger spec URL and optional headers, and imports the spec's operations as MCP tools by running `@tyk-technologies/api-to-mcp` over stdio.

### Dynamic tools

Each MCP flow registered in the database is exposed as a dynamic MCP tool. Its name, description, and input schema come from the MCP flow definition; calling it executes the associated saved workflow. Dynamic tools are synchronized at startup and can be refreshed with `refresh_mcp_tools`.

## MCP groups

MCP groups let you give an AI client a filtered view of the server. Each group selects a subset of the available built-in and dynamic tools and receives its own `mg_...` JWT API key.

The form management tools (`get_form_flows`, `create_form_flow`, and `delete_form_flow`) are available to admin MCP clients. To expose them to a group token, include the desired tool names when creating or updating the group's allowed tools. A form is created with `create_form_flow` by passing `data` (`title`, `buttonText`, and `inputs`) and `flowId` (the UUID of an existing saved flow request); `description` is optional. Its returned `render_url` is relative to the runner base URL. `get_form_flows` returns a full `render_url` when `BACKEND_APPLICATION_BASE_URL` is set, and a relative path otherwise. Form submissions use the same validation and execution path as the public `POST /forms-submit/:formId` route.

The scheduled-flow tools (`get_scheduled_flows`, `create_scheduled_flow`, and `delete_scheduled_flow`) are also available to admin MCP clients and can be granted to MCP groups. Cron expressions are evaluated in UTC using the same cron parser as the scheduling HTTP API. The `id` used by `delete_scheduled_flow` is the schedule's database ID, not an individual queued execution ID.

Use the admin `API_KEY` to manage groups and discover the tool inventory:

```bash
# List selectable tools
curl -H 'api-key: replace-with-a-secret-key' \
  'http://localhost:7000/mcp-tools?page=1&limit=20&search=flow'

# List the groups, one page at a time
curl -H 'api-key: replace-with-a-secret-key' \
  'http://localhost:7000/mcp-groups?page=1&limit=10'

# Create a group and receive its token
curl -X POST http://localhost:7000/mcp-groups \
  -H 'api-key: replace-with-a-secret-key' \
  -H 'content-type: application/json' \
  -d '{"name":"employee","tools":["get_flow_created","run_flow_request"]}'

# Reset the group token; the previous token stops working immediately
curl -X POST http://localhost:7000/mcp-groups/group-id/reset-token \
  -H 'api-key: replace-with-a-secret-key'

# Duplicate a group: same tools, new name and a newly generated token
curl -X POST http://localhost:7000/mcp-groups/group-id/duplicate \
  -H 'api-key: replace-with-a-secret-key' \
  -H 'content-type: application/json' \
  -d '{"name":"employee-copy"}'

# Remove one tool from the group
curl -X DELETE http://localhost:7000/mcp-groups/group-id/tools/run_flow_request \
  -H 'api-key: replace-with-a-secret-key'
```

Connect an MCP client with the returned group token:

```text
http://ip_or_domain_where_docker_running:7000/mcp?api-key=mg_group_token
```

Requests with that token only list and invoke the group's selected tools. Updating a group changes the tools available to its existing token; resetting the token revokes the old token. Group tokens expire after one year.

## Credentials

Credentials are secrets shared by any number of flows. Create one in the frontend's **Credentials** page or through the API:

```bash
curl -X POST http://localhost:7000/credentials \
  -H 'api-key: replace-with-a-secret-key' \
  -H 'content-type: application/json' \
  -d '{"key":"OpenAI token","value":"replace-with-the-secret","description":"Used by the support flows"}'
```

- **Key:** converted to uppercase without accents, with spaces replaced by underscores (`OpenAI token` becomes `OPENAI_TOKEN`). It cannot change after creation.
- **Description:** optional, up to 255 characters. It is stored as plain text, so do not put secrets in it.
- **Value:** encrypted with AES-256-GCM using `ENCRYPT_KEY` and a random IV. It is never returned; you can only replace it.

Use it in any setting that accepts expressions, as `Bearer $credential.OPENAI_TOKEN` or inside an expression, as `{{$credential.OPENAI_TOKEN}}`. The runner loads the value on every run, so a replaced value applies from the next run. If a credential does not exist, the flow fails before its first step.

Credentials only work in remote runs. If an external API returns the secret in its response, it is saved in the flow logs like any other output.

## HTTP routes

Protected routes require the admin `api-key` header (or an `api-key` query parameter). The `/mcp` endpoint also accepts `mg_...` group tokens. Public form render and submit routes do not require an API key; creating a form does.

| Method and route | Purpose |
| --- | --- |
| `GET /health` | Check service availability; no API key required. |
| `POST /run` | Execute a flow provided in the request body. |
| `POST /flow-requests` | Create or update a saved flow request. |
| `POST /forms` | Create a form linked to a saved flow request; returns its ID and relative `render_url`. Requires the admin API key. |
| `GET /forms` | List forms with their linked flow metadata. Requires the admin API key. |
| `DELETE /forms/:formId` | Delete a form by UUID. Requires the admin API key. |
| `GET /forms-render/:formId` | Render a saved form as a server-side React HTML page. |
| `POST /forms-submit/:formId` | Validate submitted form values and execute its linked flow request. |
| `GET /flow-requests/:id` | Return one saved flow request (flow and plugins) by UUID. |
| `PUT /flow-requests/:id` | Replace the flow, and optionally the plugins, of an existing flow request by UUID. Keeps its name, description, and schema. |
| `DELETE /flow-requests/:id` | Delete a flow request by UUID. |
| `GET /flow-requests/:id/logs` | Return the last 10 executions of a flow request, newest first. |
| `POST /scheduled-flows` | Create a UTC cron schedule for a saved flow request. |
| `GET /scheduled-flows` | List schedules and their flow names. |
| `DELETE /scheduled-flows/:id` | Delete a scheduled flow by its numeric ID. |
| `POST /mcp-flows`, `GET /mcp-flows` | Create an MCP flow or list registered MCP flows, newest first (paginated with `page` and `limit`, default 20, max 100; `search` filters by tool or server name). |
| `GET`, `PUT`, `DELETE /mcp-flows/:id` | Inspect, update, or delete an MCP flow by ID. |
| `POST /mcp-flows/refresh` | Synchronize registered MCP tools with the database. |
| `POST /mcp-servers/import-tools` | Import the tools of a third-party MCP server (HTTP or stdio config) into the MCP flow registry. |
| `GET /mcp-tools` | List built-in and dynamic tools available for MCP groups, ordered by name. Paginated with `page` and `limit` (default 20, max 100); `search` filters by tool or server name. |
| `GET`, `POST /mcp-groups` | List MCP groups, newest first (paginated with `page` and `limit`, default 10, max 100), or create one with selected tools. |
| `GET`, `PUT`, `DELETE /mcp-groups/:id` | Inspect, update, or delete an MCP group by ID. |
| `POST /mcp-groups/:id/reset-token` | Replace the group token and return the new one. |
| `POST /mcp-groups/:id/duplicate` | Create a new group (body `{ "name" }`) with the same tools as `:id` and return it with its new token. |
| `DELETE /mcp-groups/:id/tools/:toolName` | Remove a tool from an MCP group. |
| `GET /credentials` | List credentials by key, without their values. Paginated with `page` and `limit` (default 20, max 100); `search` filters by key. |
| `POST /credentials` | Create a credential (body `{ "key", "value", "description" }`; `description` is optional). Returns 409 if the key exists. |
| `GET /credentials/:id` | Return a credential's key, description and dates, without its value. |
| `PUT /credentials/:id` | Replace a credential's `value`, `description` or both; omitted fields are kept. The key cannot change. |
| `DELETE /credentials/:id` | Delete a credential. Flows that still use it fail until it is created again. |
| `POST /webhooks/:id_flow_request/run` | Execute a saved flow request by UUID; requires `WEBHOOK_MODE=true`. |
| `GET /metrics` | Expose Prometheus metrics for HTTP requests, MCP tool calls, and flow executions; no API key required. |
| `/mcp` | MCP Streamable HTTP endpoint. Accepts the admin key or an `mg_...` group token. |

Create a schedule with a five-field cron expression (UTC):

```bash
curl -X POST http://localhost:7000/scheduled-flows \
  -H 'api-key: replace-with-a-secret-key' \
  -H 'content-type: application/json' \
  -d '{"flow_request_id":"flow-request-uuid","cron_expression":"0 9 * * *"}'
```

The runner polls for due schedules every five seconds, queues each flow request, and records its next cron occurrence. Deleting a flow request also deletes its schedules.

## Metrics

Metrics are numbers the runner records while it works, such as how many times a tool was called or how long a flow took to run. Watching them helps you spot slow tools, failing flows, or endpoints under load without reading logs.

The runner publishes these numbers in the Prometheus text format at `GET /metrics`. Open `http://localhost:7000/metrics` in a browser or fetch it with `curl http://localhost:7000/metrics` to see them. No API key is required. Each line is a metric name, optional labels in braces, and a value, for example:

```text
mcp_tool_calls_total{tool_name="run_flow_request"} 12
http_requests_total{method="POST",route="/run",status_code="200"} 12
flow_executions_total{flow_name="send-report",status="success"} 12
```

The runner records three families of metrics:

| Metric | Type | Labels | What it tells you |
| --- | --- | --- | --- |
| `http_requests_total` | counter | `method`, `route`, `status_code` | How many HTTP requests each endpoint received, split by status code. |
| `http_request_duration_seconds` | histogram | `method`, `route`, `status_code` | How long each HTTP request took. |
| `mcp_tool_calls_total` | counter | `tool_name` | How many times each MCP tool was called. |
| `mcp_tool_duration_seconds` | histogram | `tool_name` | How long each MCP tool took to run. |
| `flow_executions_total` | counter | `flow_request_id`, `flow_name`, `status` | How many flows ran, and whether each run succeeded or failed. |
| `flow_execution_duration_seconds` | histogram | `flow_request_id`, `flow_name` | How long each flow execution took. |

Histograms store durations in buckets, so a tool like Prometheus can compute averages and percentiles such as p95 from them.

### View the dashboard with Docker Compose

The repository includes a `docker-compose.yml` that starts Prometheus (which collects the metrics) and Grafana (which draws the charts). It also includes a ready-made Grafana dashboard.

1. Start the runner as described in [Run the Docker image](#run-the-docker-image), so it listens on port `7000`.
2. From the `run-flow-request-remotely` directory, start the monitoring stack:

   ```bash
   # Set GRAFANA_ADMIN_PASSWORD in .env first (see .env.example)
   docker compose up -d
   ```

3. Open Grafana at `http://localhost:5000` and log in as `admin` with the password you set in `GRAFANA_ADMIN_PASSWORD`.
4. Open the **Run Flow Request — Metrics** dashboard. It charts tool calls and latency, HTTP requests and latency, and flow executions and latency.

For example, after calling the `run_flow_request` tool a few times, the **MCP Tool Calls** panel shows a bar for it, and the **MCP Tool Latency** panel shows its p50, p95, and p99 durations. Prometheus scrapes `http://host.docker.internal:7000/metrics` every 15 seconds, so new data appears within that window. Stop the stack with `docker compose down`.

