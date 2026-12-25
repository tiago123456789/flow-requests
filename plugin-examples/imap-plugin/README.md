# IMAP Email Plugin

Read, search, move, flag and delete emails on any IMAP server. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-imap](https://www.npmjs.com/package/n8n-nodes-imap) (#69). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ImapPlugin
```

- npm package: `imap-plugin-flow-requests`
- CDN (browser): https://unpkg.com/imap-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/imap-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ImapPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `host` | text | yes | IMAP server, such as imap.example.com. |
| `port` | text | yes | IMAP port. Default: `993`. |
| `user` | text | yes | Mailbox user, usually the email address. |
| `password` | text | yes | Password or app password. |
| `secure` | select | yes | Whether to connect with TLS. Use false only for STARTTLS on port 143. `true` or `false`. Default: `true`. |

## Actions

| Action | What it does |
|---|---|
| `listEmails` (default) | List emails |
| `getEmail` | Get email with attachments |
| `moveEmail` | Move email |
| `copyEmail` | Copy email |
| `setFlags` | Change flags |
| `deleteEmail` | Delete email |
| `appendEmail` | Add email to mailbox |
| `listMailboxes` | List mailboxes |
| `mailboxStatus` | Get mailbox status |
| `createMailbox` | Create mailbox |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `mailbox` | text | `listEmails`, `getEmail`, `moveEmail`, `copyEmail`, `setFlags`, `deleteEmail`, `appendEmail`, `mailboxStatus` | Mailbox folder. Default: `INBOX`. |
| `unseenOnly` | select | `listEmails` | Whether to return only unread emails. `true` or `false`. |
| `from` | text | `listEmails` | Sender address or name to match. |
| `subject` | text | `listEmails` | Subject text to match. |
| `since` | text | `listEmails` | Only emails received on or after this date, such as 2026-01-31. |
| `search` | json-editor | `listEmails` | Extra imapflow search criteria, such as {"flagged":true}. JSON. |
| `limit` | text | `listEmails` | Maximum number of emails, newest first. Default: `10`. |
| `includeBody` | select | `listEmails` | Whether to also return text, HTML and attachment names. `true` or `false`. Default: `false`. |
| `uid` | text | `getEmail` (required), `moveEmail` (required), `copyEmail` (required), `setFlags` (required), `deleteEmail` (required) | Unique ID of the email, from List emails. |
| `destination` | text | `moveEmail` (required), `copyEmail` (required) | Target mailbox folder. |
| `flags` | text | `setFlags` (required), `appendEmail` | IMAP flags, such as \Seen or \Flagged. Comma-separated or a JSON array. |
| `flagMode` | select | `setFlags` | Whether to add, remove or replace the flags. One of `add`, `remove`, `set`. Default: `add`. |
| `rawMessage` | textarea | `appendEmail` (required) | Complete email in RFC 822 (.eml) format. |
| `mailboxPath` | text | `createMailbox` (required) | Full path of the mailbox. |

## Output

`data` depends on the action: a list of emails, one email, or a small result object. Attachments are `{ fileName, mimeType, size, base64 }`.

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
  "type": "ImapPlugin",
  "name": "imapStep",
  "setting": {
    "action": "listEmails",
    "host": "{{this.state.envData.IMAP_HOST}}",
    "port": "993",
    "user": "your-user",
    "password": "{{this.state.envData.IMAP_PASSWORD}}",
    "secure": "true"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.

See `skill.md` for the machine-readable description used by AI agents.
