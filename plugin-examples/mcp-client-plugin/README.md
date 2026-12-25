# MCP Client Plugin

List and call tools, resources and prompts on a remote MCP server. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-mcp](https://www.npmjs.com/package/n8n-nodes-mcp) (#4). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
McpClientPlugin
```

- npm package: `mcp-client-plugin-flow-requests`
- CDN (browser): https://unpkg.com/mcp-client-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/mcp-client-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `McpClientPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `serverUrl` | text | yes | Streamable HTTP address of the MCP server, usually ending in /mcp. |
| `bearerToken` | text | no | Token sent as a Bearer authorization header. |
| `headers` | json-editor | no | Extra headers, such as {"X-API-Key":"..."}. JSON. |

## Actions

| Action | What it does |
|---|---|
| `listTools` | List tools |
| `callTool` (default) | Call tool |
| `listResources` | List resources |
| `listResourceTemplates` | List resource templates |
| `readResource` | Read resource |
| `listPrompts` | List prompts |
| `getPrompt` | Get prompt |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `timeout` | text | `listTools`, `callTool`, `listResources`, `listResourceTemplates`, `readResource`, `listPrompts`, `getPrompt` | Maximum wait in milliseconds. Default: `60000`. |
| `toolName` | text | `callTool` (required) | Name of the tool. |
| `toolArguments` | json-editor | `callTool` | Arguments of the tool. JSON. Default: `{}`. |
| `resourceUri` | text | `readResource` (required) | URI of the resource. |
| `promptName` | text | `getPrompt` (required) | Name of the prompt. |
| `promptArguments` | json-editor | `getPrompt` | Arguments of the prompt. JSON. Default: `{}`. |

## Output

`data` is the MCP result. List actions return every page. A tool that reports an error returns `ok: false`.

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason" }
```

Missing or invalid settings throw an error before anything runs.

## Example

```json
{
  "type": "McpClientPlugin",
  "name": "mcpClientStep",
  "setting": {
    "action": "callTool",
    "serverUrl": "{{this.state.envData.MCP_CLIENT_SERVER_URL}}",
    "toolName": "search"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Keep credentials in environment variables, not in the flow.
- Supports the Streamable HTTP transport. Local (stdio) servers and the older HTTP+SSE transport are not supported.

See `skill.md` for the machine-readable description used by AI agents.
