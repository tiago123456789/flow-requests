# Skill: Gmail SMTP Plugin

**Name:** GmailSmtpNode
**Version:** 1.3.0
**npm package:** gmail-smtp-plugin-flow-requests
**CDN (browser):** https://unpkg.com/gmail-smtp-plugin-flow-requests@1.3.0/dist/bundle.js
**CDN (server):** https://unpkg.com/gmail-smtp-plugin-flow-requests@1.3.0/dist/deno-bundle.js
**Library name:** GmailSmtpNode

---

## Description

Sends an email through Gmail's SMTP server (`smtp.gmail.com`, port 465, TLS)
using nodemailer, authenticated with a Gmail/Google Workspace address and a
Google App Password. Supports plain-text or HTML bodies, multiple
comma-separated recipients, cc, bcc and reply-to. Use it whenever a flow must
deliver a real email from the user's own Gmail account.

With `action` = `read`, it instead reads emails from a Gmail mailbox through
IMAP (`imap.gmail.com`, port 993, TLS) with the same credentials. It returns
the most recent emails (optionally only those received since a date),
parsed with mailparser, newest first.

With `action` = `delete`, it moves the emails with the given IMAP UIDs (the
`uid` values returned by `read`) from a mailbox to the Gmail Trash, over IMAP
with the same credentials.

**The node only works when the flow runs server-side** (`run-flow-request-remotely`,
Deno). Browsers cannot open SMTP/IMAP connections.

---

## When to use this plugin

- Send a notification or alert email from the user's Gmail account.
- Email a report or AI-generated summary produced by earlier nodes.
- Reply to a form submission with a confirmation email.
- Read recent emails (`action` = `read`) so later nodes (AI, filters, webhooks)
  can process them.
- Delete emails (`action` = `delete`) after processing them, using the `uid`
  values returned by `read`.
- Prefer `MailtrapNode` instead when the goal is testing email in a sandbox inbox.

---

## Node properties (settings)

| Property name | Type | Required | Default | Description |
|---|---|---|---|---|
| `action` | select | yes | `send` | `send` = send an email (SMTP); `read` = read emails (IMAP); `delete` = move emails to Trash by UID (IMAP). A missing value means `send`. |
| `user` | text | yes | — | Gmail address used for SMTP login and as the sender address. |
| `appPassword` | text | yes | — | Google App Password. Always `{{ state.envData.GMAIL_APP_PASSWORD }}`. Spaces are stripped. |
| `fromName` | text | no | — | Sender display name. |
| `to` | text | yes | — | Recipient(s), comma-separated. Supports `{{ }}`. |
| `cc` | text | no | — | Cc recipient(s), comma-separated. |
| `bcc` | text | no | — | Bcc recipient(s), comma-separated. |
| `replyTo` | text | no | — | Reply-To address. |
| `subject` | text | yes | — | Subject line. Supports `{{ }}`. |
| `bodyType` | select | yes | `text` | `text` = plain-text body (uses `text`); `html` = HTML body (uses `html`). |
| `text` | textarea | yes, when `bodyType` = `text` | — | Plain-text body. Supports `{{ }}`. |
| `html` | code-editor | yes, when `bodyType` = `html` | — | HTML body. Supports `{{ }}`. |
| `attachments` | json-editor | no | — | JSON array of `{ filename, content, encoding?, contentType? }`. `content` is plain text unless `encoding` is `base64`. File paths and URLs are not supported. Supports `{{ }}`. |
| `mailbox` | text | no | `INBOX` | (`read` only) Mailbox to read, e.g. `[Gmail]/All Mail`. |
| `since` | text | no | — | (`read` only) Only emails received on or after this date (`YYYY-MM-DD`). Supports `{{ }}`. |
| `limit` | number | no | `10` | (`read` only) Maximum number of most recent emails to return. |
| `deleteMailbox` | text | no | `INBOX` | (`delete` only) Mailbox the UIDs belong to. Must match the mailbox used by `read`. |
| `uid` | text | yes, when `action` = `delete` | — | (`delete` only) UID(s) to delete, comma-separated. Supports `{{ }}`. |

`fromName`, `to`, `cc`, `bcc`, `replyTo`, `subject`, `bodyType`, `text`, `html`
and `attachments` apply only to `action` = `send`. `to` and `subject` are required only then.

---

## Output shape

### `action` = `send`

Success:
```json
{
  "ok": true,
  "data": {
    "messageId": "<id@gmail.com>",
    "accepted": ["to@example.com"],
    "rejected": [],
    "response": "250 2.0.0 OK ..."
  }
}
```

- `messageId`: the Message-ID header of the sent email.
- `accepted` / `rejected`: recipient addresses the SMTP server accepted/rejected.
- `response`: the raw final SMTP server response.

Failure (SMTP/network error, returned, not thrown):
```json
{ "ok": false, "error": "Invalid login: 535-5.7.8 Username and Password not accepted ..." }
```

Throws before connecting when a required setting is missing:
- `"You need to provide the Gmail address"`
- `"You need to provide the Gmail App Password"`
- `"You need to provide a 'to' email"`
- `"You need to provide a subject"`
- `"You need to provide a text body"` (bodyType `text`)
- `"You need to provide an HTML body"` (bodyType `html`)
- `"Invalid 'attachments': ..."` (not a JSON array, or an item without `filename`/`content`)

### `action` = `read`

Success (emails newest first; `from`/`to`/`cc` are display strings, `html` is
`null` for plain-text emails, `seen` tells whether the email was already read):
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

Failure (IMAP error, returned, not thrown):
```json
{ "ok": false, "error": "Invalid credentials (Failure)" }
```

Throws before connecting:
- `"Invalid 'since' date: ..."`
- `"Invalid 'limit': ... Use a positive number"`

### `action` = `delete`

Success (`deleted` = UIDs moved to Trash; `trash` = the Trash folder path,
localized, e.g. `[Gmail]/Lixeira`):
```json
{
  "ok": true,
  "data": { "mailbox": "INBOX", "trash": "[Gmail]/Trash", "deleted": [4821] }
}
```

Failure (returned, not thrown):
- `"No email found with uid ... in <mailbox>"`
- `"Could not find the Gmail Trash folder"`
- IMAP errors, e.g. `"Invalid credentials (Failure)"`

Throws before connecting:
- `"You need to provide the email UID to delete"`
- `"Invalid 'uid': ... Use a positive number or comma-separated numbers"`

Emails are moved to Trash (Gmail purges it after 30 days). When
`deleteMailbox` is the Trash folder itself, they are deleted permanently.

---

## How to reference output in downstream nodes

- `{{ steps.sendGmail.output.ok }}`: true when the email was sent
- `{{ steps.sendGmail.output.data.messageId }}`: Message-ID of the email
- `{{ steps.sendGmail.output.error }}`: error message on failure
- `{{ steps.readGmail.output.data.emails }}`: array of read emails
- `{{ steps.readGmail.output.data.emails[0].subject }}`: subject of the newest email
- `{{ steps.readGmail.output.data.emails[0].uid }}`: UID to pass to `delete`
- `{{ steps.deleteGmail.output.data.deleted }}`: UIDs that were deleted

---

## Example flow snippets

Plain-text notification:

```json
{
  "type": "GmailSmtpNode",
  "name": "sendGmail",
  "setting": {
    "user": "me@gmail.com",
    "appPassword": "{{ state.envData.GMAIL_APP_PASSWORD }}",
    "fromName": "Flow Requests Bot",
    "to": "team@example.com, boss@example.com",
    "subject": "Workflow completed",
    "bodyType": "text",
    "text": "The flow finished successfully."
  }
}
```

HTML email using data from a previous node:

```json
{
  "type": "GmailSmtpNode",
  "name": "sendReport",
  "setting": {
    "user": "{{ state.envData.GMAIL_USER }}",
    "appPassword": "{{ state.envData.GMAIL_APP_PASSWORD }}",
    "to": "{{ state.request.body.email }}",
    "subject": "Your report",
    "bodyType": "html",
    "html": "<h1>Report</h1><p>{{ steps.aiNode.output.data }}</p>"
  }
}
```

Read recent emails:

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

Delete the newest email returned by `readGmail`:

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

---

## Constraints and caveats

- **Server-side only**: the flow must run via `run-flow-request-remotely` (Deno).
- **App Password required**: needs 2-Step Verification on the Google account;
  the normal account password does not work.
- **Keep secrets in env**: store the App Password as `GMAIL_APP_PASSWORD` and
  reference it with `{{ state.envData.GMAIL_APP_PASSWORD }}`.
- **Sender address**: always the authenticated `user`; Gmail rewrites other
  `From` addresses unless they are configured "Send mail as" aliases.
- **Sending limits**: about 500 recipients/day (personal Gmail), 2,000 (Workspace).
- **Attachments** can be sent, but are not returned when reading.
- **Reading does not change emails**: fetching does not mark them as read.
  Only `action` = `delete` changes the mailbox.
- **UIDs are per mailbox**: always delete from the same mailbox you read from.
