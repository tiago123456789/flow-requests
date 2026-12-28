# Skill: Run Flow Requests Remote Runner Locally

**Name:** run-flow-request-remotely-locally  
**Description:** Guide for coding agents that start the `run-flow-request-remotely` server on the user's machine with Docker Compose, verify it is healthy, and instruct the user to connect the hosted Flow Requests frontend to it through **Actions → Configure remote**.

---

## Purpose and scope

Use this skill when the user asks to run the remote runner locally, test remote execution on their own machine, or connect https://flow-requests.vercel.app to a local backend.

The skill covers:

1. Starting the stack defined in `run-flow-request-remotely/docker-compose.local.yml`.
2. Waiting for it to boot and checking `GET http://localhost:7000/health`.
3. Reading the `API_KEY` from `run-flow-request-remotely/.env`.
4. Telling the user how to configure the remote in the browser.

The agent cannot click in the user's browser unless a browser tool is available; by default, give the user the browser steps to follow.

| File | Responsibility |
|---|---|
| `run-flow-request-remotely/docker-compose.local.yml` | Local stack: `app` (port `7000`), `postgres_db` (port `5434`), `queue` (port `5435`) |
| `run-flow-request-remotely/.env` | Environment for `app` (loaded through `env_file`), including `API_KEY` |
| `run-flow-request-remotely/.env.example` | Template for `.env` |
| `run-flow-request-remotely/main.ts` | Hono server; `GET /health` returns `{ "message": "ok" }` |
| `frontend/components/configure-remote-modal.tsx` | "Configure remote" dialog (Endpoint + API Key fields) |

---

## Prerequisites

- Git, Docker and Docker Compose are installed and the Docker daemon is running (`docker info`).

---

## Step 0 — Get the project and open the runner folder

If the current directory is not already a checkout of the Flow Requests repository (check for a `run-flow-request-remotely/` folder), clone it:

```bash
git clone https://github.com/tiago123456789/flow-requests.git
cd flow-requests
```

If a `flow-requests` folder already exists, do not clone over it: `cd` into it and, if the user agrees, run `git pull` to update it.

Then go to the remote runner folder. **Run every later command from this folder:**

```bash
cd run-flow-request-remotely
```

### Create `.env` if missing

A fresh clone has no `.env` (it is git-ignored). If `.env` does not exist in `run-flow-request-remotely/`:

  ```bash
  cp .env.example .env
  ```

  Then replace the placeholder values:
  - `API_KEY` — a random value (for example `openssl rand -hex 16`).
  - `MCP_TOKEN_SECRET` — a random value.
  - `ENCRYPT_KEY` — generate with `openssl rand -hex 32`.
  - Keep `DB_URL` and `QUEUE_DB_URL` as in `.env.example`; they point to the `postgres_db` and `queue_db` containers.

- Never commit `.env`, and do not print secrets other than the `API_KEY` the user needs to paste.

---

## Step 1 — Start the stack

From the `run-flow-request-remotely` folder (Step 0):

```bash
docker-compose -f docker-compose.local.yml up -d
```

If `docker-compose` is not installed but Compose v2 is, use `docker compose -f docker-compose.local.yml up -d` instead. The first run builds the `app` image, which can take a few minutes.

## Step 2 — Wait 30 seconds

The `app` container waits for both Postgres healthchecks before starting, so give it time:

```bash
sleep 30
```

## Step 3 — Health check

```bash
curl -s http://localhost:7000/health
```

Expected response:

```json
{
  "message": "ok"
}
```

(The server returns it compact: `{"message":"ok"}`.)

If the response is anything else, or the connection is refused:

1. Retry up to 3 more times, waiting 10 seconds between attempts.
2. If it still fails, inspect the stack:

   ```bash
   docker-compose -f docker-compose.local.yml ps
   docker-compose -f docker-compose.local.yml logs --tail=100 app
   ```

3. Common causes:
   - Postgres containers not yet healthy — wait longer.
   - Port `7000`, `5434` or `5435` already in use — free the port or stop the conflicting container.
   - Missing or invalid variables in `.env` — compare with `.env.example`.
   - Image build failure — read the build output and fix before retrying.

**Do not continue to the browser steps until the health check returns `{"message":"ok"}`.**

## Step 4 — Read the API key

```bash
grep '^API_KEY=' .env | cut -d= -f2- | tr -d "\"'"
```

Give this value to the user so they can paste it into the frontend.

## Step 5 — Instruct the user to configure the remote

Tell the user to:

1. Open https://flow-requests.vercel.app/workflows/list
2. Click the **Actions** button.
3. Under **Remote**, click **Configure remote**.
4. In **Endpoint (API URL)**, enter `http://localhost:7000`
5. In **API Key**, paste the `API_KEY` value from `run-flow-request-remotely/.env` (Step 4).
6. Click **Save**.

After saving, the user can use **Actions → Scheduled Flows** or other remote features to confirm the frontend talks to the local server.

---

## Stopping the stack

```bash
docker-compose -f docker-compose.local.yml down
```

Adding `-v` also deletes the Postgres volumes (`postgres_data`, `queue_data`) and all stored data. Only use it if the user explicitly wants a clean reset, and warn them first.

---

## Troubleshooting

- **Browser cannot reach `http://localhost:7000` from the HTTPS site:** modern Chrome and Firefox treat `localhost` as a secure context, so this normally works. If a request is blocked, check the browser console for CORS or mixed-content errors and try another browser.
- **401 / unauthorized responses:** the API key in the frontend does not match `API_KEY` in `.env`. Re-copy it, and if `.env` changed, restart the app: `docker-compose -f docker-compose.local.yml up -d --force-recreate app`.
- **Code changes not reflected:** rebuild with `docker-compose -f docker-compose.local.yml up -d --build`.
