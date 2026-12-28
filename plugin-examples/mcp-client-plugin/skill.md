# Skill: MCP Client Plugin

**Name:** McpClientPlugin  
**Version:** 1.0.0  
**npm package:** mcp-client-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/mcp-client-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/mcp-client-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** McpClientPlugin

---

## Description

List and call tools, resources and prompts on a remote MCP server. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Call a tool on an MCP server from a flow.
- See which tools, resources or prompts a server has.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `serverUrl` | text | yes | Streamable HTTP address of the MCP server, usually ending in /mcp. |
| `bearerToken` | text | no | Token sent as a Bearer authorization header. |
| `headers` | json-editor | no | Extra headers, such as {"X-API-Key":"..."}. JSON. |

## Actions (`action`)

| Action | What it does |
|---|---|
| `listTools` | List tools |
| `callTool` (default) | Call tool |
| `listResources` | List resources |
| `listResourceTemplates` | List resource templates |
| `readResource` | Read resource |
| `listPrompts` | List prompts |
| `getPrompt` | Get prompt |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `timeout` | text | `listTools`, `callTool`, `listResources`, `listResourceTemplates`, `readResource`, `listPrompts`, `getPrompt` | Maximum wait in milliseconds. Default: `60000`. |
| `toolName` | text | `callTool` (required) | Name of the tool. |
| `toolArguments` | json-editor | `callTool` | Arguments of the tool. JSON. Default: `{}`. |
| `resourceUri` | text | `readResource` (required) | URI of the resource. |
| `promptName` | text | `getPrompt` (required) | Name of the prompt. |
| `promptArguments` | json-editor | `getPrompt` | Arguments of the prompt. JSON. Default: `{}`. |

## Output shape

`data` is the MCP result. List actions return every page. A tool that reports an error returns `ok: false`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.mcpClientStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.mcpClientStep.output.data}}` — the full result
- `{{this.state.steps.mcpClientStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Keep credentials in environment variables, not in the flow.
- Supports the Streamable HTTP transport. Local (stdio) servers and the older HTTP+SSE transport are not supported.
