# Skill: AI Agent Plugin

**Name:** AiAgentNode
**Version:** 2.0.0
**npm package:** ai-agent-plugin-flow-request
**CDN (browser):** https://unpkg.com/ai-agent-plugin-flow-request@2.0.0/dist/bundle.js
**CDN (server):** https://unpkg.com/ai-agent-plugin-flow-request@2.0.0/dist/deno-bundle.js
**Library name:** AiAgentNode

---

## Description

A LangChain agent that runs on an [OpenRouter](https://openrouter.ai) model.
It has two actions:

- **AI Agent** (`action: "aiAgent"`, default): answers `userPrompt`. It can
  - use tools from remote MCP servers
  - save the conversation in Postgres (`sessions_messages`) and reuse the last
    20 messages of a session
  - retrieve the closest documents from a pgvector `documents` table (RAG)
- **Ingest data into RAG** (`action: "ingestRag"`): embeds `ingestText` with
  an OpenRouter embedding model and saves it in `documents`.

Without `databaseUrl` the agent is stateless. Redis is no longer supported
(removed in 2.0.0).

---

## When to use this plugin

- A chatbot that remembers each user's last 20 messages (`sessionId` +
  `reuseHistory`).
- A Q&A assistant over your own documents: ingest them with `ingestRag`, then
  ask with `enableRag`.
- Summarise or transform text (e.g. from a Firecrawl node) with a system prompt.
- Let an agent call tools from one or more remote MCP servers.

---

## Node properties (settings)

| Property name | Type | Shown for | Required | Default | Description |
|---|---|---|---|---|---|
| `action` | select | always | yes | `aiAgent` | `aiAgent` or `ingestRag`. |
| `token` | text | always | yes | — | OpenRouter API key, for chat and embeddings. Use `{{ this.state.envData.OPENROUTER_API_KEY }}`. |
| `model` | select | aiAgent | yes | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | OpenRouter model id from the list (models with tool calling). |
| `systemPrompt` | textarea | aiAgent | yes | — | The agent's instructions. |
| `userPrompt` | textarea | aiAgent | yes | — | The current user message. Supports `{{ }}` expressions. |
| `mcpServersJson` | json-editor | aiAgent | no | — | `{"mcpServers": {...}}` with remote Streamable HTTP URLs and optional headers. |
| `databaseUrl` | text | always | conditional | — | Postgres/Supabase URL. Required for `ingestRag`, `enableRag`, `sessionId` and `reuseHistory`. |
| `sessionId` | text | aiAgent | no | — | Conversation id. With `databaseUrl`, user and agent messages are saved. |
| `reuseHistory` | select `"true"`/`"false"` | aiAgent | no | `"false"` | Load the session's last 20 messages (`ORDER BY created_at DESC LIMIT 20`) into the conversation. Needs `sessionId` and `databaseUrl`. |
| `enableRag` | select `"true"`/`"false"` | aiAgent | no | `"false"` | Add the closest documents from `documents` to the system prompt. |
| `ragTopK` | number | aiAgent + enableRag | no | `3` | Number of documents to retrieve. |
| `embeddingModel` | text | always | no | `openai/text-embedding-3-small` | OpenRouter embedding model. Use the same one for ingest and search. |
| `embeddingDimensions` | number | always | no | `1536` | Embedding vector size; sets `documents.embedding` as `vector(N)` when the table is created. |
| `ingestText` | textarea | ingestRag | yes | — | Text to embed and save. |
| `ingestMetadata` | json-editor | ingestRag | no | — | JSON object stored in `documents.metadata`. |

### Tables (created automatically if missing)

- `sessions_messages(id, session_id, message, sent_by ('user' | 'agent'), created_at, updated_at)`
- `documents(id, content, metadata jsonb, embedding vector(N), created_at)`, and
  `CREATE EXTENSION IF NOT EXISTS vector`

### Remote MCP configuration

```json
{
  "mcpServers": {
    "flowRequests": {
      "url": "https://your-flow-server.example.com/mcp",
      "headers": {
        "api-key": "{{ this.state.envData.MCP_API_KEY }}"
      }
    }
  }
}
```

Each URL must use HTTP or HTTPS. Tools are loaded with LangChain's
`MCPAdapter` and named `<server-name>_<tool-name>`. Connections close after
each run.

---

## Output shape

AI Agent success (`data` is the answer text):
```json
{ "ok": true, "data": "The assistant's reply text." }
```

Ingest success:
```json
{ "ok": true, "data": { "id": 7, "dimensions": 1536 } }
```

Failure while running (model, MCP or database error):
```json
{ "ok": false, "error": "connect ECONNREFUSED ..." }
```

Missing or invalid settings throw an error instead of returning `ok: false`.

---

## How to reference output in downstream nodes

```
{{ steps.aiNode.output.ok }}         — boolean, true on success
{{ steps.aiNode.output.data }}       — the agent's reply text (aiAgent)
{{ steps.ingest.output.data.id }}    — id of the new document (ingestRag)
{{ steps.aiNode.output.error }}      — error message on failure
```

---

## Example flow snippets

Chatbot with history and RAG:

```json
{
  "type": "AiAgentNode",
  "name": "qa",
  "setting": {
    "action": "aiAgent",
    "token": "{{ this.state.envData.OPENROUTER_API_KEY }}",
    "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    "systemPrompt": "You are a helpful assistant. Answer concisely.",
    "userPrompt": "{{ steps.inputNode.output.data.question }}",
    "databaseUrl": "{{ this.state.envData.DATABASE_URL }}",
    "sessionId": "{{ steps.inputNode.output.data.userId }}",
    "reuseHistory": "true",
    "enableRag": "true",
    "ragTopK": 3
  }
}
```

Ingest a document into RAG:

```json
{
  "type": "AiAgentNode",
  "name": "ingest",
  "setting": {
    "action": "ingestRag",
    "token": "{{ this.state.envData.OPENROUTER_API_KEY }}",
    "databaseUrl": "{{ this.state.envData.DATABASE_URL }}",
    "ingestText": "{{ steps.inputNode.output.data.text }}",
    "ingestMetadata": { "source": "faq" }
  }
}
```

Stateless agent using a remote MCP server:

```json
{
  "type": "AiAgentNode",
  "name": "askMcpAgent",
  "setting": {
    "token": "{{ this.state.envData.OPENROUTER_API_KEY }}",
    "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    "systemPrompt": "You are a helpful assistant. Use tools when needed.",
    "userPrompt": "Find the flow with ID 42 and summarize its status.",
    "mcpServersJson": {
      "mcpServers": {
        "flowRequests": {
          "url": "https://your-flow-server.example.com/mcp",
          "headers": { "api-key": "{{ this.state.envData.MCP_API_KEY }}" }
        }
      }
    }
  }
}
```

---

## Constraints and caveats

- **Credentials are sensitive.** Keep `OPENROUTER_API_KEY`, MCP header
  credentials and `DATABASE_URL` in the flow's environment variables.
- **History window is 20 messages.** Older rows stay in `sessions_messages` but
  are not sent to the model. Only the user prompt and the final answer are
  saved, not tool calls. The system prompt is never saved.
- **Use the same embedding model for ingest and search.** Changing
  `embeddingDimensions` does not alter an existing `documents` table.
- **pgvector is required** for RAG and ingest. The database user must be able
  to run `CREATE EXTENSION IF NOT EXISTS vector`, or the extension must already
  be installed.
- **Tool round limit:** at most 8 model/tool rounds per run.
- **No streaming:** the full answer is returned when the agent finishes.
- **Model availability:** free OpenRouter models may be rate limited. Run
  `pnpm run update-models` to refresh the model list.
