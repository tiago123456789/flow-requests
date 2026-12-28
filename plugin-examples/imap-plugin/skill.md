# Skill: IMAP Email Plugin

**Name:** ImapPlugin  
**Version:** 1.0.0  
**npm package:** imap-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/imap-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/imap-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ImapPlugin

---

## Description

Read, search, move, flag and delete emails on any IMAP server. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Fetch unread or matching emails from a mailbox that is not Gmail.
- Download an email with its attachments.
- Move, flag or delete processed emails.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `host` | text | yes | IMAP server, such as imap.example.com. |
| `port` | text | yes | IMAP port. Default: `993`. |
| `user` | text | yes | Mailbox user, usually the email address. |
| `password` | text | yes | Password or app password. |
| `secure` | select | yes | Whether to connect with TLS. Use false only for STARTTLS on port 143. `true` or `false`. Default: `true`. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` depends on the action: a list of emails, one email, or a small result object. Attachments are `{ fileName, mimeType, size, base64 }`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.imapStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.imapStep.output.data}}` — the full result
- `{{this.state.steps.imapStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.
