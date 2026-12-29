# Flow Requests

Build, test, and reuse API workflows—with support for AI agents through MCP.

Flow Requests is a visual workflow builder for API testing and automation. Connect requests into reusable flows, extend them with plugins, and run automations from MCP-compatible AI agents.

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, and React Flow.
- **Remote runner:** Deno, Hono, PostgreSQL, Docker, and MCP.
- **AI:** LangChain.js, OpenRouter, AssemblyAI, and [AI agent skills](#ai-agent-skills).
- **Storage:** IndexedDB locally; PostgreSQL for remote flows.
- **Hosting:** Vercel for the frontend; Render or Docker for the remote runner.
- **Example plugin integrations:** Firecrawl, SerpApi, Linear, Telegram, and Mailtrap.

## Features

- **Visual workflow builder**: Connect API requests and workflow nodes in a drag-and-drop canvas to build and test multi-step automations.

- **Import API collections**: Bring existing requests into Flow Requests from Insomnia, Postman, Bruno, and Apidog.

- **MCP server**: Register a saved automation as an MCP tool. An AI agent can call the tool with its declared inputs and execute the flow through the Flow Requests MCP server.

- **External MCP servers**: Register a third-party MCP server over HTTP, stdio, or an OpenAPI spec URL, import its tools, and expose them to AI agents through the same Flow Requests MCP endpoint.

- **Connect AI agents**: Connect MCP-compatible clients—including Codex, Claude Code, OpenCode, and others—to run registered automations from an agent conversation.

- **Convert automations into MCP tools**: Give each tool a name, description, and input schema, then make it available to connected MCP clients.

- **MCP groups**: Scope an MCP client to a selected set of tools with its own revocable `mg_...` JWT API key. Groups can mix built-in tools, flow tools, and tools imported from external MCP servers. [Learn more](#mcp-groups).

- **Scheduled automations**: Schedule workflows with UTC cron expressions and manage their recurring executions from the workflows list.

- **Form builder**: Build a form in the app whose submission triggers a saved flow. The remote runner renders the form as a page, validates the submitted values, and runs the linked workflow with them.

- **Metrics and dashboards**: The remote runner records Prometheus metrics for HTTP requests, MCP tool calls, and flow executions, and ships a Grafana dashboard to visualize them.

- **Copy and paste flows**: Copy a flow and paste it into a new one to reuse its nodes, connections, and environment settings instead of rebuilding the workflow.

- **Extensible plugins**: Add custom nodes to connect external services or implement workflow-specific logic. Plugin fields can use rich input types, including a code editor and a JSON editor, instead of a plain text box.

- **Run and inspect**: Execute flows and review their results to test API behavior and troubleshoot workflows.

- **Reusable and shareable workflows**: Save flows and export or import them as JSON.

## Create and use a custom plugin

A plugin adds a new kind of step to Flow Requests. For example, you could add a step that looks up a GitHub profile or sends a message to another service. You build the step once, then add it to workflows like any other node.

### Create a plugin from the example template

The easiest way to create a plugin manually is to copy the [`plugin-examples/template`](plugin-examples/template/) folder and adapt it. The template is a starter project with example fields and a GitHub example; its `execute()` method is intentionally not implemented, so you need to add the action you want the plugin to perform.

1. **Make your own copy** of the template. From the Flow Requests repository root, run:

   ```bash
   cp -r plugin-examples/template my-first-plugin
   cd my-first-plugin
   ```

2. **Give the plugin its own package details.** In `package.json`, change `name`, `version`, and `description`. Keep the `main` and `browser` entries: they point to the server and browser bundles created by the build.

3. **Choose what people will see in Flow Requests.** In `src/index.ts`, edit `getConfig()`:
   - Change the description to explain the step.
   - Change the properties to the questions or choices a user needs to fill in.
   - The template already shows text fields, a dropdown, and a field that only appears for one selected operation.

4. **Choose what the step does.** In the same file, implement `execute()`. This is where the plugin uses the settings from the form—for example, to call an API with `fetch()`—and returns the result. The template has a commented-out GitHub example to guide you. Use `this.parseExpression()` for text settings that might contain values from earlier workflow steps, such as `{{ steps.previousStep.output.data.id }}`.

5. **Use one matching name in three places.** The plugin `name` and `type` in `getConfig()` and the `library` value in `webpack.config.cjs` must be identical. For example, use `MyFirstPlugin` in all three places. This is also the **Library name** you will enter when installing the plugin.

6. **Install, test, and build it.** From your plugin folder, install its dependencies, then run the template's checks and build:

   ```bash
   npm install
   npm test
   npm run build
   ```

   The build creates `dist/bundle.js` for the browser and `dist/deno-bundle.js` for the remote server. The template's starter test is only a placeholder, so add tests for your plugin's behavior. The template's [`README.md`](plugin-examples/template/README.md) and the [custom plugin guide](skills/create-custom-plugin-flow-request.md) have more detail about the files and APIs.

### Choose a field type: code editor or JSON editor

Each property you declare in `getConfig()` has a `type` that decides which input the user sees. Besides `text`, `textarea`, and `select`, Flow Requests supports two richer editors. The **code editor** (`code-editor`) is a large box with syntax highlighting and line numbers for writing code. The **JSON editor** (`json-editor`) is a box that helps users write a JSON object and warns them when the syntax is invalid. Use them when a field holds code or structured data, since a plain textarea makes mistakes hard to spot.

For example, the built-in CodeNode plugin declares its two fields like this:

```typescript
{
  label: "Code",
  name: "code",
  type: "code-editor", // highlighted code box
  required: true,
  default: null,
},
{
  label: "Data (JSON)",
  name: "data",
  type: "json-editor", // JSON box with validation
  required: false,
  default: null,
}
```

In the app, a `code-editor` field renders with syntax coloring, and a `json-editor` field renders with JSON formatting and error feedback as the user types.

### Publish the plugin

To make your plugin available to Flow Requests, publish its package to npm. You need an npm account, and the package name must be available:

```bash
npm login
npm publish --access public
```

After publishing, npm makes the plugin files available through unpkg. Replace the example package name and version below with yours:

| Where the flow runs | Bundle | Example URL |
| --- | --- | --- |
| In the browser | `dist/bundle.js` | `https://unpkg.com/my-first-plugin@1.0.0/dist/bundle.js` |
| On the remote server | `dist/deno-bundle.js` | `https://unpkg.com/my-first-plugin@1.0.0/dist/deno-bundle.js` |

Use a versioned URL so a published update does not unexpectedly change a plugin already in use.

### Install it in Flow Requests

1. Open **Install Custom Plugins** in Flow Requests.
2. Paste the browser bundle URL, for example `https://unpkg.com/my-first-plugin@1.0.0/dist/bundle.js`.
3. Enter the **Library name**—for example, `MyFirstPlugin`. It must match the three names from step 5.
4. Select **Install Plugin**. The new step will be available in the workflow builder.

Think of this as adding a new tool to your toolbox: the URL tells Flow Requests where to get it, and the library name tells Flow Requests which plugin to load.

### What happens when a workflow runs?

- **In the browser:** Flow Requests loads `dist/bundle.js` from the installed URL and uses it to run the plugin step in the browser.
- **On the remote server:** `run-flow-request-remotely` loads the Deno version of the plugin. The flow request must include the plugin entry (its URL and `libraryName`) in its `plugins` list. For example:

  ```json
  {
    "url": "https://unpkg.com/my-first-plugin@1.0.0/dist/bundle.js",
    "libraryName": "MyFirstPlugin"
  }
  ```

  Include this object in the `plugins` list sent to the remote runner or stored with the flow request. For the current remote runner, use the public unpkg URL shown above; it converts that package URL to the Deno bundle when loading the plugin. See the [remote runner guide](run-flow-request-remotely/README.MD) for running flows on the server.

For example, if a workflow looks up a GitHub profile, a browser run loads the browser bundle, while a remote run loads the Deno bundle. In either case, the workflow uses the same plugin step and settings.

For an AI-agent-oriented, step-by-step reference, see [Create a custom plugin](skills/create-custom-plugin-flow-request.md).

## Remote workflow runner

Run saved Flow Requests workflows through a remote HTTP and MCP service. Saved flow data, including `envData`, is encrypted at rest with AES-256-GCM. Set `ENCRYPT_KEY` in the runner deployment to a stable 64-character hexadecimal key; generate one with `openssl rand -hex 32`. Keep the key private and unchanged, since encrypted flows cannot be read without it. Scheduled-flow processing is optional: set `QUEUE_DB_URL` in the runner deployment to start its scheduler and queue workers. If it is unset, the API runs without scheduled executions. When a flow execution fails, MCP clients receive a structured tool error (`isError: true`) with the error message instead of an unhandled protocol error. See the [remote runner documentation](run-flow-request-remotely/README.MD) for configuration and Docker usage instructions.

## Prompt to setup the flow request on your own machine

Copy and paste this prompt into any AI coding agent with terminal access:

```text
Set up and run the Flow Requests backend locally using this skill:
https://raw.githubusercontent.com/tiago123456789/flow-requests/refs/heads/master/skills/run-flow-request-remotely-locally.md

Download and read the skill, then execute its instructions.

Requirements:
- Follow applicable workspace instructions.
- Reuse an existing repository checkout if available; otherwise clone it.
- Preserve existing local changes, configuration, and database data.
- Verify Docker and Docker Compose are available.
- If .env is missing, create it from .env.example and generate the required secrets.
- Start the local Docker Compose stack.
- Verify http://localhost:7000/health returns {"message":"ok"}.
- If startup fails, inspect logs and resolve the issue without deleting existing data.
- Never expose secrets except the API key needed for browser configuration.
- Leave the application running when finished.

Return:
1. The application link: https://flow-requests.vercel.app/workflows/list
2. The local backend endpoint.
3. The API key.
4. Brief instructions for clicking the floating settings button (bottom-right corner) → Save.
5. Whether the health check passed.

Perform the setup, rather than only describing the steps. If your environment cannot execute commands, clearly explain the limitation and provide the commands I need to run.
```

## MCP groups

MCP groups let you give an AI client a limited view of the remote MCP server. Each group selects which built-in and dynamic tools that client can list and call, and receives its own revocable `mg_...` API key. Use groups to give a person, team, or project only the tools they need instead of sharing the admin key.

### How it works

- The admin `API_KEY` exposes every tool and can manage groups.
- An `mg_...` group token exposes only the tools selected for its group.
- A group can include built-in tools, dynamic flow tools, and tools imported from external MCP servers.
- Group tokens are HS256 JWTs with a one-year expiration. They are stored in PostgreSQL, so resetting a token or deleting its group revokes access immediately.

### Create and manage groups in the app

1. Open **Flows → MCP Groups**.
2. Enter the remote endpoint and admin API key, then select **Save**. The app stores this connection for its other remote features.
3. Optional: register an external MCP server so its tools are available for selection. See [Connect an external MCP server](#connect-an-external-mcp-server).
4. Select **Create group**, enter a name, and choose the tools to expose. Use search to filter, **Select all** or **Clear** to adjust the selection, and the **built-in**/**dynamic** badges to tell tool types apart. Tools imported from external servers show their server name.
5. Select **Create group**. Copy the `mg_...` token from the dialog and store it securely; it is shown only when the group is created or its token is reset.

From the same page you can edit a group's name and tools, remove a single tool, reset its token, or delete the group.

### Connect an external MCP server

You can extend the available tools with tools from third-party MCP servers. Registering a server connects to it, lists its tools, and stores each one as a proxy entry in Flow Requests. When an AI agent calls an imported tool, Flow Requests forwards the call to that server. Imported tools are available in the MCP group tool picker, labeled with their server name.

Register a server from the app's MCP server dialog, or with the admin-only `register_mcp_server` MCP tool. It accepts a `server_name`, a `transport` (`http`, `stdio`, or `openapi`), and either a `url` (with optional `headers`) for HTTP or a `command` (with optional `args` and `env`) for stdio. The admin API key is required.

#### Run stdio MCP servers with npx, uvx, or Docker

Many MCP servers are published as command-line programs that speak stdio. The remote runner starts the command as a subprocess and talks to it over standard input and output. Register one with `transport: "stdio"`, a `command`, and optional `args` and `env`.

The runner image already includes Node.js (`npx`), `uv` (`uvx`), and the Docker CLI, so any of these launchers work:

| Launcher | `command` | Example `args` |
| --- | --- | --- |
| Node.js package | `npx` | `["-y", "@modelcontextprotocol/server-filesystem", "/data"]` |
| Python package | `uvx` | `["mcp-server-time"]` |
| Docker image | `docker` | `["run", "-i", "--rm", "ghcr.io/example/my-mcp-server:latest"]` |

For example, to register a Python stdio server:

```json
{
  "server_name": "time",
  "transport": "stdio",
  "command": "uvx",
  "args": ["mcp-server-time"]
}
```

Pass secrets such as API tokens through `env` instead of hard-coding them in `args`.

Docker-based stdio servers run as sibling containers, so the runner container must be able to reach the host's Docker daemon. Mount the Docker socket when you start it:

```bash
docker run -d --name test_run_remotely \
  -p 7000:7000 \
  --env-file .env \
  -v /var/run/docker.sock:/var/run/docker.sock \
  docker.io/tiagorosadacost/run-flow-request-remotely-test:latest
```

The socket mount gives the container control over the host's Docker daemon, so this setup is best suited to a VPS or another machine you fully control, not a shared host. If you only use `npx` or `uvx` servers, you can omit the mount.

#### Register from an OpenAPI spec

The dialog also accepts an **OpenAPI** spec URL as a shortcut. Select the **OpenAPI** transport, paste the URL of an OpenAPI / Swagger JSON spec, and optionally add request headers. On submit, Flow Requests runs [`@tyk-technologies/api-to-mcp`](https://www.npmjs.com/package/@tyk-technologies/api-to-mcp) on the remote runner to convert the spec into MCP tools and import them.

Under the hood this composes a stdio config equivalent to:

```bash
npx -y @tyk-technologies/api-to-mcp@latest \
  --spec https://petstore3.swagger.io/api/v3/openapi.json \
  --headers '{"X-Api-Version":"1.0.0"}'
```

The `--headers` argument is included only when the headers field is non-empty. The resulting tools are stored and exposed exactly like any other imported stdio server.

Use the `list_mcp_flows` MCP tool to inspect what is registered. It returns both flow and proxy tools and accepts optional `server_name` and `name` filters (case-insensitive substring match).

The same import is available over HTTP:

```bash
curl -X POST http://localhost:7000/mcp-servers/import-tools \
  -H 'api-key: replace-with-a-secret-key' \
  -H 'content-type: application/json' \
  -d '{"server_name":"my-server","config":{"type":"http","url":"http://localhost:9000/mcp"}}'
```

### Connect an MCP client

Configure the client with the remote MCP endpoint and send the group token in the `api-key` header:

```text
URL:    http://ip_or_domain_where_docker_running:7000/mcp
Header: api-key: mg_group_token
```

The key is not accepted in the URL. For example, in OpenCode:

```bash
opencode mcp add flow-requests \
  --url 'http://ip_or_domain_where_docker_running:7000/mcp' \
  --header 'api-key=mg_group_token'
```

The client will only list and invoke the group's selected tools.

### Manage groups with the API

Group management routes require the admin `API_KEY`; group tokens are accepted only by the `/mcp` endpoint.

```bash
# List the built-in and dynamic tools available to groups (paginated; search is optional)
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

# Remove one tool from the group
curl -X DELETE http://localhost:7000/mcp-groups/group-id/tools/run_flow_request \
  -H 'api-key: replace-with-a-secret-key'
```

See the [remote runner documentation](run-flow-request-remotely/README.MD) for the complete route table and configuration.

### Security notes

- Send the admin key and group tokens only in the `api-key` header. Requests with `api-key` only in the URL query string get `401 Unauthorized`. If a client or webhook caller still uses the URL, move the key to the header and reset it, since URLs can be stored in logs.
- Store group tokens securely. A token cannot be viewed again later; reset the group token if you lose it.
- Updating a group's tools changes what its existing token can access.
- Reset a token or delete a group to revoke access.
- Changing `MCP_TOKEN_SECRET` invalidates every existing group token. If unset, tokens are signed with `API_KEY`.
- A group token can create new groups only with tools already available to that group.

## AI agent skills

Use the included skills to help AI agents work with Flow Requests:

- [Create a flow (automation)](skills/create-new-flow-flow-requests.md) — instructions for generating valid flows, including browser and export formats, nodes, expressions, and plugins.
- [Create a custom plugin](skills/create-custom-plugin-flow-request.md) — instructions for building, testing, and publishing custom Flow Requests nodes.
- [Run the remote runner locally](skills/run-flow-request-remotely-locally.md) — instructions for starting `run-flow-request-remotely` with Docker Compose, checking `/health`, and connecting the hosted frontend through the floating settings button in the bottom-right corner.
