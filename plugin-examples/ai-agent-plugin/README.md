# AI Agent Plugin

An AI agent built with [LangChain](https://js.langchain.com) on top of
[OpenRouter](https://openrouter.ai). It can:

- use tools from remote MCP servers, through the LangChain MCP adapter
- save and reuse each user's conversation history in Postgres/Supabase
- answer with RAG: it finds the closest documents in a pgvector `documents`
  table and gives them to the agent as context
- ingest text into that RAG table (the **Ingest data into RAG** action)

> **2.0.0 breaking change:** Redis (Upstash) was removed. History now lives in a
> Postgres `sessions_messages` table, configured with `databaseUrl`.

## Library name

Use this exact value as the **Library Name** when installing the plugin in
Flow Requests:

```
AiAgentNode
```

- npm package: `ai-agent-plugin-flow-request`
- CDN (browser): https://unpkg.com/ai-agent-plugin-flow-request@2.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/ai-agent-plugin-flow-request@2.0.0/dist/deno-bundle.js

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. In Flow Requests, open **Install Custom Plugins**.
3. Paste the CDN URL to `dist/bundle.js`.
4. Enter the library name `AiAgentNode`.
5. Click **Install**.

## Actions

| Action | Value | What it does |
|---|---|---|
| AI Agent | `aiAgent` (default) | Answers `userPrompt` using the system prompt, MCP tools, history and RAG. |
| Ingest data into RAG | `ingestRag` | Embeds `ingestText` and saves it in the `documents` table. |

Flows created before 2.0.0 have no `action`, so they run as **AI Agent**.

## Configuration

| Setting | Type | Shown for | Required | Description |
|---|---|---|---|---|
| `action` | select | always | yes | `aiAgent` or `ingestRag`. |
| `token` | text | always | yes | OpenRouter API token, used for chat and embeddings. Use `{{ this.state.envData.OPENROUTER_API_KEY }}`. |
| `model` | select | AI Agent | yes | OpenRouter model. The list holds models with tool-calling support. Default `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`. |
| `systemPrompt` | textarea | AI Agent | yes | Instructions that define the agent's behaviour. |
| `userPrompt` | textarea | AI Agent | yes | The user message. Supports `{{ }}` expressions. |
| `mcpServersJson` | json-editor | AI Agent | no | Remote Streamable HTTP MCP servers (see below). |
| `databaseUrl` | text | always | conditional | Postgres/Supabase URL. Required for ingest, RAG, a session id, or history reuse. Leave blank for stateless runs. |
| `sessionId` | text | AI Agent | no | The user's conversation id. With `databaseUrl`, each run saves the user message and the agent answer. |
| `reuseHistory` | select (`true`/`false`) | AI Agent | no | **Reuse the history from user.** Loads the session's last 20 messages so the agent remembers the conversation. Needs `sessionId` and `databaseUrl`. |
| `enableRag` | select (`true`/`false`) | AI Agent | no | Search the `documents` table and give the closest documents to the agent. Needs `databaseUrl`. |
| `ragTopK` | number | AI Agent + RAG on | no | How many documents to retrieve. Default `3`. |
| `embeddingModel` | text | always | no | OpenRouter embedding model. Default `openai/text-embedding-3-small`. Use the same one for ingest and search. |
| `embeddingDimensions` | number | always | no | Vector size of the embedding model. Default `1536`. Sets the column size when `documents` is created. |
| `ingestText` | textarea | Ingest | yes | Text to embed and save. |
| `ingestMetadata` | json-editor | Ingest | no | JSON object saved with the document, e.g. `{"source": "faq"}`. |

### Database tables

The node creates the tables it needs the first time it uses them
(`CREATE ... IF NOT EXISTS`):

```sql
CREATE TABLE sessions_messages (
  id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  message TEXT NOT NULL,
  sent_by TEXT NOT NULL CHECK (sent_by IN ('user', 'agent')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE documents (
  id BIGSERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  embedding vector(1536) NOT NULL,  -- embeddingDimensions
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

The database user needs permission to create the `vector` extension. On
Supabase, pgvector is available in every project.

### How history works

- With `sessionId` and `databaseUrl`, each run saves two rows: the user prompt
  (`sent_by = 'user'`) and the final answer (`sent_by = 'agent'`). Tool calls
  are not saved.
- With **Reuse the history from user** = Yes, the node first loads the
  session's last 20 messages (`ORDER BY created_at DESC LIMIT 20`) and passes
  them to the agent oldest first.

### How RAG works

When `enableRag` is Yes, the node embeds the user prompt, takes the `ragTopK`
closest documents by cosine distance (`embedding <=> query`), and adds them to
the system prompt as a numbered "Relevant context" block.

### Remote MCP tools

`mcpServersJson` takes an `mcpServers` map. Each entry has a Streamable HTTP
URL and optional string headers. Headers support Flow Requests expressions:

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

The servers are loaded with `MCPAdapter` from `@langchain/mcp-adapters`. Tool
names get the server name as a prefix (`flowRequests_<tool>`). Connections are
closed when the run ends.

## Output

On success, `data` is the agent's answer text:

```json
{ "ok": true, "data": "The assistant's reply text." }
```

Ingest returns the new document id and the vector size:

```json
{ "ok": true, "data": { "id": 7, "dimensions": 1536 } }
```

On failure:

```json
{ "ok": false, "error": "..." }
```

Missing or invalid settings throw an error instead.

## Example flow nodes

Agent with history and RAG:

```json
{
  "type": "AiAgentNode",
  "name": "supportAgent",
  "setting": {
    "action": "aiAgent",
    "token": "{{ this.state.envData.OPENROUTER_API_KEY }}",
    "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    "systemPrompt": "You are a support assistant. Answer from the context when you can.",
    "userPrompt": "{{ steps.inputNode.output.data.question }}",
    "databaseUrl": "{{ this.state.envData.DATABASE_URL }}",
    "sessionId": "{{ steps.inputNode.output.data.userId }}",
    "reuseHistory": "true",
    "enableRag": "true",
    "ragTopK": 3
  }
}
```

Ingest a document:

```json
{
  "type": "AiAgentNode",
  "name": "ingestFaq",
  "setting": {
    "action": "ingestRag",
    "token": "{{ this.state.envData.OPENROUTER_API_KEY }}",
    "databaseUrl": "{{ this.state.envData.DATABASE_URL }}",
    "ingestText": "{{ steps.inputNode.output.data.text }}",
    "ingestMetadata": { "source": "faq" }
  }
}
```

The complete browser flow-builder clipboard payload for a stateless MCP agent
is in [`mcp-agent-flow.json`](./mcp-agent-flow.json). Set
`OPENROUTER_API_KEY`, `MCP_API_KEY`, and your MCP endpoint URL before running it.

## Development

- `pnpm install`: install dependencies
- `pnpm test`: run unit tests
- `pnpm run build`: produce `dist/bundle.js` and `dist/deno-bundle.js`
- `pnpm run update-models`: refresh the model list in `src/openrouter-models.ts`
  from the OpenRouter API

The browser bundle only serves `getConfig()`, so LangChain is left out of it
(webpack `externals`). The Deno bundle includes LangChain, and loads the
Postgres driver (`npm:postgres`) at run time.

## Caveats

- Keep the OpenRouter token, MCP credentials and database URL in environment
  variables.
- Changing `embeddingDimensions` after `documents` exists does not alter the
  table. Use a new database or drop the table first.
- The agent can make at most 8 tool rounds per run.
- Model availability, pricing and rate limits are set by OpenRouter.

See `skill.md` for the machine-readable description used by AI agents.
