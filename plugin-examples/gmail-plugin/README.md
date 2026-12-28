# Gmail SMTP Plugin

Sends email from your Gmail (or Google Workspace) account through Gmail's SMTP
server (`smtp.gmail.com:465`), or reads and deletes emails in a mailbox through
Gmail's IMAP server (`imap.gmail.com:993`). All actions are authenticated with a
**Google App Password**.

## What it is

This plugin adds a `GmailSmtpNode` node to Flow Requests. You give it your
Gmail address, an App Password, the recipients, a subject and a plain-text or
HTML body, and it sends the email with [nodemailer](https://nodemailer.com).
Use it for notifications, reports or any automated message that should come
from your real Gmail account.

With the **Ação** setting set to **Ler emails**, the node instead reads the
most recent emails of a mailbox (optionally only since a date) and returns them
as its output, so later nodes can process them.

With **Ação** set to **Deletar email**, the node moves the emails with the given
UIDs (the `uid` returned by **Ler emails**) to the Gmail Trash.

> **Server-side only.** SMTP and IMAP need raw TCP sockets, which browsers don't
> provide. The node appears in the builder and can be configured there, but it
> only sends or reads mail when the flow runs on the server
> (`run-flow-request-remotely`, Deno). Running it in the browser fails.

## Library name

Use this exact value as the **Library Name** when installing the plugin in
Flow Requests:

```
GmailSmtpNode
```

- npm package: `gmail-smtp-plugin-flow-requests`
- CDN (browser): https://unpkg.com/gmail-smtp-plugin-flow-requests@1.3.0/dist/bundle.js
- CDN (server): https://unpkg.com/gmail-smtp-plugin-flow-requests@1.3.0/dist/deno-bundle.js

## Getting an App Password

1. Turn on **2-Step Verification** for your Google account.
2. Go to https://myaccount.google.com/apppasswords and create an App Password.
3. Copy the 16-character password (spaces are fine; the plugin removes them).
4. Save it in the flow's environment variables as `GMAIL_APP_PASSWORD`.

The same App Password works for IMAP. IMAP access is always on for Gmail
accounts, so reading needs no extra setup.

## Installation

1. Build the plugin: `npm install && npm run build`
2. In Flow Requests, open **Install Custom Plugins**.
3. Paste the CDN URL to `dist/bundle.js`.
4. Enter the library name `GmailSmtpNode`.
5. Click **Install**.

## Configuration

| Setting | Type | Required | Description |
|---|---|---|---|
| `action` | select | yes | `send` (Enviar email, default), `read` (Ler emails) or `delete` (Deletar email). Controls which fields below are shown. |
| `user` | text | yes | Gmail address used to log in (both actions). It is also the sender address. |
| `appPassword` | text | yes | Google App Password. Use `{{ state.envData.GMAIL_APP_PASSWORD }}`. |
| `fromName` | text | no | Display name shown to recipients, e.g. `Flow Requests Bot`. |
| `to` | text | yes | Recipient(s), comma-separated. |
| `cc` | text | no | Cc recipient(s), comma-separated. |
| `bcc` | text | no | Bcc recipient(s), comma-separated. |
| `replyTo` | text | no | Address that replies should go to. |
| `subject` | text | yes | Email subject. |
| `bodyType` | select | yes | `text` (Plain text, default) or `html` (HTML). |
| `text` | textarea | yes (shown when `bodyType` = `text`) | Plain-text body. |
| `html` | code-editor | yes (shown when `bodyType` = `html`) | HTML body. |
| `attachments` | json-editor | no | JSON array of `{ filename, content, encoding?, contentType? }`. `content` is plain text unless `encoding` is `base64`. File paths and URLs are not supported. |

The `fromName` to `attachments` settings only show when `action` = `send`. These only
show when `action` = `read`:

| Setting | Type | Required | Description |
|---|---|---|---|
| `mailbox` | text | no | Mailbox to read. Default `INBOX`. Gmail labels work too, e.g. `[Gmail]/All Mail`. |
| `since` | text | no | Only emails received on or after this date, e.g. `2026-12-01`. Empty means all emails. |
| `limit` | number | no | Maximum number of emails to return (the most recent ones). Default `10`. |

These only show when `action` = `delete`:

| Setting | Type | Required | Description |
|---|---|---|---|
| `deleteMailbox` | text | no | Mailbox the email is in. Default `INBOX`. UIDs only make sense inside their mailbox, so use the same one you read from. |
| `uid` | text | yes | UID of the email to delete (`data.emails[].uid` from **Ler emails**). Separate several UIDs with commas, e.g. `12, 15`. |

Deleted emails go to the Gmail Trash (found by its `\Trash` flag, so localized
names like `[Gmail]/Lixeira` work), where Gmail removes them for good after 30
days. A plain IMAP delete on Gmail would only archive the email. If
`deleteMailbox` is the Trash itself, the email is deleted permanently.

All fields support `{{ }}` expressions.

Required environment variables:
- `GMAIL_APP_PASSWORD`: your Google App Password.

## Output

### Enviar email (`action` = `send`)

Success:
```json
{
  "ok": true,
  "data": {
    "messageId": "<...@gmail.com>",
    "accepted": ["to@example.com"],
    "rejected": [],
    "response": "250 2.0.0 OK ..."
  }
}
```

Failure (SMTP error, e.g. wrong password):
```json
{ "ok": false, "error": "Invalid login: 535-5.7.8 Username and Password not accepted ..." }
```

### Ler emails (`action` = `read`)

Success (emails sorted newest first):
```json
{
  "ok": true,
  "data": {
    "mailbox": "INBOX",
    "total": 1,
    "emails": [
      {
        "uid": 4821,
        "messageId": "<id@mail.gmail.com>",
        "date": "2026-12-18T14:03:00.000Z",
        "from": "Jane <jane@example.com>",
        "to": "me@gmail.com",
        "cc": null,
        "subject": "Hello",
        "text": "Plain-text body",
        "html": "<p>HTML body</p>",
        "seen": false
      }
    ]
  }
}
```

Failure (IMAP error, e.g. wrong password):
```json
{ "ok": false, "error": "Invalid credentials (Failure)" }
```

### Deletar email (`action` = `delete`)

Success (`deleted` lists the UIDs that were moved to Trash):
```json
{
  "ok": true,
  "data": { "mailbox": "INBOX", "trash": "[Gmail]/Trash", "deleted": [4821] }
}
```

Failure (no email with that UID in the mailbox, no Trash folder, or IMAP error):
```json
{ "ok": false, "error": "No email found with uid 4821 in INBOX" }
```

Missing required settings, an invalid `since` date, an invalid `limit` or an
invalid `uid` throw before any connection is made.

## Example

```json
{
  "type": "GmailSmtpNode",
  "name": "sendGmail",
  "setting": {
    "user": "me@gmail.com",
    "appPassword": "{{ state.envData.GMAIL_APP_PASSWORD }}",
    "fromName": "Flow Requests Bot",
    "to": "team@example.com",
    "subject": "Workflow completed",
    "bodyType": "text",
    "text": "The flow finished successfully."
  }
}
```

Reading the 10 most recent emails since a date:

```json
{
  "type": "GmailSmtpNode",
  "name": "readGmail",
  "setting": {
    "action": "read",
    "user": "me@gmail.com",
    "appPassword": "{{ state.envData.GMAIL_APP_PASSWORD }}",
    "mailbox": "INBOX",
    "since": "2026-12-01",
    "limit": 10
  }
}
```

Later nodes can use `{{ steps.readGmail.output.data.emails }}`.

Deleting the newest email read above:

```json
{
  "type": "GmailSmtpNode",
  "name": "deleteGmail",
  "setting": {
    "action": "delete",
    "user": "me@gmail.com",
    "appPassword": "{{ state.envData.GMAIL_APP_PASSWORD }}",
    "deleteMailbox": "INBOX",
    "uid": "{{ steps.readGmail.output.data.emails[0].uid }}"
  }
}
```

## Development

- `npm install`: install dependencies (also runs the build)
- `npm test`: run unit tests (nodemailer, imapflow and mailparser are mocked)
- `npm run build`: produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-side only (see above).
- The sender address is always the authenticated Gmail account; Gmail rewrites
  any other `From` address unless it is a configured "Send mail as" alias.
- Gmail sending limits apply (about 500 recipients/day for personal accounts,
  2,000 for Workspace).
- Keep the App Password in an environment variable, never in the node settings.
- Reading never changes emails; only the delete action does.

See `skill.md` for the machine-readable description used by AI agents.
