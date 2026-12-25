import {
  NodeBase,
  NodeConfig,
  NodeInput,
  NodeReturn,
} from "core-package-mini-n8n";
import type { ImapFlow as ImapFlowClient } from "npm:imapflow";

// Gmail SMTP settings. Port 465 uses implicit TLS.
const GMAIL_SMTP_HOST = "smtp.gmail.com";
const GMAIL_SMTP_PORT = 465;

// Gmail IMAP settings. Port 993 uses implicit TLS.
const GMAIL_IMAP_HOST = "imap.gmail.com";
const GMAIL_IMAP_PORT = 993;

const DEFAULT_MAILBOX = "INBOX";
const DEFAULT_LIMIT = 10;

const SHOW_ON_SEND = { keyCheck: "action", valueExpected: "send" };
const SHOW_ON_READ = { keyCheck: "action", valueExpected: "read" };
const SHOW_ON_DELETE = { keyCheck: "action", valueExpected: "delete" };

interface Attachment {
  filename: string;
  content: string;
  encoding?: string;
  contentType?: string;
}

class GmailSmtpNode extends NodeBase {
  constructor(state: any) {
    super(state);
  }

  getConfig(): NodeConfig {
    return {
      name: "GmailSmtpNode", // name === type === output.library in webpack.config.cjs
      type: "GmailSmtpNode", // name === type === output.library in webpack.config.cjs
      description:
        "Send email through Gmail SMTP, or read or delete emails through Gmail IMAP, using an App Password",
      ai_description:
        "Gmail node with three actions selected by the 'action' setting. 'send': sends an email through Gmail's SMTP server (smtp.gmail.com:465), supports plain-text or HTML bodies, multiple comma-separated recipients, cc, bcc, reply-to and attachments. 'read': reads emails from a Gmail mailbox through IMAP (imap.gmail.com:993), optionally only those received since a date, newest first, up to a limit, and returns them as data.emails. 'delete': moves emails, identified by their IMAP UID (the 'uid' returned by 'read') in a mailbox, to the Gmail Trash through IMAP. All actions authenticate with a Gmail address and a Google App Password. Only works when the flow runs server-side (Deno); browsers cannot open SMTP/IMAP connections.",
      properties: [
        {
          label: "Ação",
          name: "action",
          type: "select",
          required: true,
          default: "send",
          // @ts-ignore
          info: "Choose what the node does: send an email (SMTP), read emails from a mailbox (IMAP) or delete emails by UID (IMAP, moved to Trash).",
          ai_description:
            "One of 'send' (send an email), 'read' (read emails and return them) or 'delete' (move emails with the given UIDs to Trash)",
          options: [
            { label: "Enviar email", value: "send" },
            { label: "Ler emails", value: "read" },
            { label: "Deletar email", value: "delete" },
          ],
        },
        {
          label: "Gmail address",
          name: "user",
          type: "text",
          required: true,
          default: null,
          // @ts-ignore
          info: "The Gmail (or Google Workspace) address used to log in to SMTP/IMAP. When sending, it is also the sender address of the email.",
          ai_description:
            "Gmail address used for SMTP/IMAP login and as the sender, e.g. me@gmail.com",
        },
        {
          label: "App Password",
          name: "appPassword",
          type: "text",
          required: true,
          default: null,
          // @ts-ignore
          info: "16-character Google App Password used for SMTP/IMAP login (requires 2-Step Verification). Create it at myaccount.google.com/apppasswords. Store it in an environment variable and reference it here. Spaces are removed automatically.",
          ai_description:
            "Google App Password. Always reference an env variable, e.g. {{ state.envData.GMAIL_APP_PASSWORD }}",
        },
        {
          label: "From name",
          name: "fromName",
          type: "text",
          required: false,
          default: null,
          // @ts-ignore
          info: "Optional display name shown to recipients, e.g. 'Flow Requests Bot'. The sender address is always the Gmail address above.",
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "To",
          name: "to",
          type: "text",
          required: true,
          default: null,
          // @ts-ignore
          info: "Recipient email address. Separate multiple addresses with commas.",
          ai_description:
            "Recipient address(es), comma-separated, e.g. a@x.com, b@y.com",
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "Cc",
          name: "cc",
          type: "text",
          required: false,
          default: null,
          // @ts-ignore
          info: "Optional Cc recipients. Separate multiple addresses with commas.",
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "Bcc",
          name: "bcc",
          type: "text",
          required: false,
          default: null,
          // @ts-ignore
          info: "Optional Bcc recipients. Separate multiple addresses with commas.",
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "Reply-To",
          name: "replyTo",
          type: "text",
          required: false,
          default: null,
          // @ts-ignore
          info: "Optional address that replies should go to, if different from the sender.",
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "Subject",
          name: "subject",
          type: "text",
          required: true,
          default: null,
          // @ts-ignore
          info: "The subject line of the email.",
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "Body type",
          name: "bodyType",
          type: "select",
          required: true,
          default: "text",
          // @ts-ignore
          info: "Choose whether the email body is plain text or HTML.",
          ai_description: "Either 'text' (plain-text body) or 'html' (HTML body)",
          options: [
            { label: "Plain text", value: "text" },
            { label: "HTML", value: "html" },
          ],
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "Text body",
          name: "text",
          type: "textarea",
          required: false,
          default: null,
          // @ts-ignore
          info: "Plain-text content of the email. Used when Body type is Plain text.",
          conditionShow: [
            SHOW_ON_SEND,
            { keyCheck: "bodyType", valueExpected: "text" },
          ],
        },
        {
          label: "HTML body",
          name: "html",
          type: "code-editor",
          required: false,
          default: null,
          // @ts-ignore
          info: "HTML content of the email. Used when Body type is HTML.",
          conditionShow: [
            SHOW_ON_SEND,
            { keyCheck: "bodyType", valueExpected: "html" },
          ],
        },
        {
          label: "Attachments (JSON)",
          name: "attachments",
          type: "json-editor",
          required: false,
          default: null,
          // @ts-ignore
          info: 'Optional JSON array of files, e.g. [{"filename": "report.csv", "content": "a,b"}]. Set "encoding" to "base64" for binary content; "contentType" is optional.',
          ai_description:
            'JSON array of { filename, content, encoding?, contentType? }. content is plain text unless encoding is "base64". File paths and URLs are not supported',
          conditionShow: [SHOW_ON_SEND],
        },
        {
          label: "Mailbox",
          name: "mailbox",
          type: "text",
          required: false,
          default: DEFAULT_MAILBOX,
          // @ts-ignore
          info: "Mailbox (folder) to read from. Defaults to INBOX. Gmail labels can be used too, e.g. '[Gmail]/Sent Mail'.",
          ai_description:
            "IMAP mailbox to read, default 'INBOX', e.g. '[Gmail]/All Mail'",
          conditionShow: [SHOW_ON_READ],
        },
        {
          label: "Since date",
          name: "since",
          type: "text",
          required: false,
          default: null,
          // @ts-ignore
          info: "Optional. Only return emails received on or after this date, e.g. 2026-12-01. Leave empty to consider all emails.",
          ai_description:
            "Optional date (YYYY-MM-DD); only emails received on or after it are returned",
          conditionShow: [SHOW_ON_READ],
        },
        {
          label: "Max results",
          name: "limit",
          type: "number",
          required: false,
          default: DEFAULT_LIMIT,
          // @ts-ignore
          info: "Maximum number of emails to return (the most recent ones). Defaults to 10.",
          ai_description: "Maximum number of most recent emails to return, default 10",
          conditionShow: [SHOW_ON_READ],
        },
        {
          label: "Mailbox",
          name: "deleteMailbox",
          type: "text",
          required: false,
          default: DEFAULT_MAILBOX,
          // @ts-ignore
          info: "Mailbox (folder) the email is in. Defaults to INBOX. UIDs are only valid inside the mailbox they came from, so use the same mailbox you read from.",
          ai_description:
            "IMAP mailbox the UIDs belong to, default 'INBOX'; must match the mailbox used by the 'read' action",
          conditionShow: [SHOW_ON_DELETE],
        },
        {
          label: "Email UID",
          name: "uid",
          type: "text",
          required: true,
          default: null,
          // @ts-ignore
          info: "UID of the email to delete, as returned by 'Ler emails' (data.emails[].uid). Separate multiple UIDs with commas. The email is moved to the Gmail Trash.",
          ai_description:
            "IMAP UID(s) to delete, comma-separated, e.g. {{ steps.readGmail.output.data.emails[0].uid }} or '12, 15'",
          conditionShow: [SHOW_ON_DELETE],
        },
      ],
    };
  }

  private optional(value: unknown): string | undefined {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }
    const parsed = this.parseExpression(String(value)).trim();
    return parsed === "" ? undefined : parsed;
  }

  // Only the listed fields are passed on: nodemailer's 'path' and 'href' would
  // let a flow read files from the server.
  private parseAttachments(value: unknown): Attachment[] {
    const raw =
      typeof value === "object" && value !== null
        ? JSON.stringify(value)
        : this.optional(value);
    if (!raw) return [];

    let list: any;
    try {
      list = JSON.parse(raw);
    } catch {
      throw new Error("Invalid 'attachments': must be valid JSON");
    }
    if (!Array.isArray(list)) {
      throw new Error("Invalid 'attachments': must be a JSON array");
    }

    return list.map((item: any, index: number) => {
      if (
        typeof item?.filename !== "string" ||
        !item.filename.trim() ||
        typeof item.content !== "string"
      ) {
        throw new Error(
          `Invalid 'attachments': item ${index} needs a 'filename' and a text 'content'`
        );
      }
      if (![undefined, "utf-8", "base64"].includes(item.encoding)) {
        throw new Error(
          `Invalid 'attachments': item ${index} 'encoding' must be 'utf-8' or 'base64'`
        );
      }
      const attachment: Attachment = {
        filename: item.filename,
        content: item.content,
      };
      if (item.encoding) attachment.encoding = item.encoding;
      if (item.contentType) attachment.contentType = String(item.contentType);
      return attachment;
    });
  }

  async execute(node: NodeInput): Promise<NodeReturn> {
    const setting = node.settings;

    if (!setting.user) {
      throw new Error("You need to provide the Gmail address");
    }
    if (!setting.appPassword) {
      throw new Error("You need to provide the Gmail App Password");
    }

    const user = this.parseExpression(setting.user).trim();
    // Google shows App Passwords as "abcd efgh ijkl mnop"; SMTP/IMAP need no spaces.
    const pass = this.parseExpression(setting.appPassword).replace(/\s+/g, "");

    // A missing action means "send", so flows saved before the action
    // setting existed keep working.
    if (setting.action === "read") {
      return this.readEmails(setting, user, pass);
    }
    if (setting.action === "delete") {
      return this.deleteEmails(setting, user, pass);
    }
    return this.sendEmail(setting, user, pass);
  }

  private async sendEmail(
    setting: NodeInput["settings"],
    user: string,
    pass: string
  ): Promise<NodeReturn> {
    const bodyType = setting.bodyType === "html" ? "html" : "text";

    if (!setting.to) {
      throw new Error("You need to provide a 'to' email");
    }
    if (!setting.subject) {
      throw new Error("You need to provide a subject");
    }
    if (bodyType === "text" && !setting.text) {
      throw new Error("You need to provide a text body");
    }
    if (bodyType === "html" && !setting.html) {
      throw new Error("You need to provide an HTML body");
    }

    const fromName = this.optional(setting.fromName);

    const message: Record<string, string | Attachment[] | undefined> = {
      from: fromName ? `"${fromName.replace(/"/g, "")}" <${user}>` : user,
      to: this.parseExpression(setting.to),
      cc: this.optional(setting.cc),
      bcc: this.optional(setting.bcc),
      replyTo: this.optional(setting.replyTo),
      subject: this.parseExpression(setting.subject),
    };
    if (bodyType === "html") {
      message.html = this.parseExpression(setting.html);
    } else {
      message.text = this.parseExpression(setting.text);
    }
    const attachments = this.parseAttachments(setting.attachments);
    if (attachments.length > 0) message.attachments = attachments;
    for (const key of Object.keys(message)) {
      if (message[key] === undefined) delete message[key];
    }

    // Lazy remote import: SMTP needs raw TCP sockets, which only exist in the
    // server runtime (Deno). webpackIgnore keeps nodemailer out of the
    // browser bundle, which is used only for getConfig().
    const { default: nodemailer } = await import(
      /* webpackIgnore: true */ "npm:nodemailer"
    );

    const transporter = nodemailer.createTransport({
      host: GMAIL_SMTP_HOST,
      port: GMAIL_SMTP_PORT,
      secure: true,
      auth: { user, pass },
    });

    try {
      const info = await transporter.sendMail(message);
      return {
        ok: true,
        data: {
          messageId: info.messageId,
          accepted: info.accepted,
          rejected: info.rejected,
          response: info.response,
        },
      };
    } catch (error: any) {
      return { ok: false, error: error.message };
    } finally {
      transporter.close();
    }
  }

  private async readEmails(
    setting: NodeInput["settings"],
    user: string,
    pass: string
  ): Promise<NodeReturn> {
    const mailbox = this.optional(setting.mailbox) ?? DEFAULT_MAILBOX;

    const sinceRaw = this.optional(setting.since);
    let since: Date | undefined;
    if (sinceRaw) {
      since = new Date(sinceRaw);
      if (Number.isNaN(since.getTime())) {
        throw new Error(`Invalid 'since' date: ${sinceRaw}`);
      }
    }

    const limitRaw = this.optional(setting.limit);
    let limit = DEFAULT_LIMIT;
    if (limitRaw !== undefined) {
      limit = Number.parseInt(limitRaw, 10);
      if (!Number.isFinite(limit) || limit <= 0) {
        throw new Error(`Invalid 'limit': ${limitRaw}. Use a positive number`);
      }
    }

    // Lazy remote import: mailparser is Deno-only, like imapflow.
    const { simpleParser } = await import(
      /* webpackIgnore: true */ "npm:mailparser"
    );

    return this.withMailbox(user, pass, mailbox, async (client) => {
      const found = await client.search(since ? { since } : { all: true }, {
        uid: true,
      });
      // UIDs grow with arrival order: the last ones are the newest.
      const uids = (found || []).slice(-limit);

      const emails: Array<Record<string, any>> = [];
      if (uids.length > 0) {
        for await (const msg of client.fetch(
          uids,
          { uid: true, source: true, flags: true },
          { uid: true }
        )) {
          const parsed = await simpleParser(msg.source);
          emails.push({
            uid: msg.uid,
            messageId: parsed.messageId ?? null,
            date: parsed.date ? parsed.date.toISOString() : null,
            from: parsed.from?.text ?? null,
            to: parsed.to?.text ?? null,
            cc: parsed.cc?.text ?? null,
            subject: parsed.subject ?? null,
            text: parsed.text ?? null,
            html: parsed.html || null,
            seen: msg.flags ? msg.flags.has("\\Seen") : false,
          });
        }
      }

      emails.sort((a, b) => b.uid - a.uid);

      return {
        ok: true,
        data: { mailbox, total: emails.length, emails },
      };
    });
  }

  private async deleteEmails(
    setting: NodeInput["settings"],
    user: string,
    pass: string
  ): Promise<NodeReturn> {
    const uidRaw = this.optional(setting.uid);
    if (uidRaw === undefined) {
      throw new Error("You need to provide the email UID to delete");
    }
    const uids = uidRaw.split(",").map((part) => part.trim());
    if (uids.some((part) => !/^[1-9]\d*$/.test(part))) {
      throw new Error(
        `Invalid 'uid': ${uidRaw}. Use a positive number or comma-separated numbers`
      );
    }
    const uidNumbers = uids.map(Number);

    const mailbox = this.optional(setting.deleteMailbox) ?? DEFAULT_MAILBOX;

    return this.withMailbox(
      user,
      pass,
      mailbox,
      async (client) => {
        // Gmail localizes folder names (e.g. "[Gmail]/Lixeira"), so find the
        // Trash by its special-use flag instead of by name.
        const folders = await client.list();
        const trash = folders.find((f) => f.specialUse === "\\Trash")?.path;
        if (!trash) {
          return { ok: false, error: "Could not find the Gmail Trash folder" };
        }

        const notFound = {
          ok: false,
          error: `No email found with uid ${uidNumbers.join(", ")} in ${mailbox}`,
        };

        let deleted: number[];
        if (mailbox === trash) {
          // Already in Trash: deleting from Trash removes it permanently.
          const ok = await client.messageDelete(uidNumbers, { uid: true });
          if (!ok) return notFound;
          deleted = uidNumbers;
        } else {
          // A plain IMAP delete on Gmail only archives; moving to Trash
          // really deletes (Gmail purges Trash after 30 days).
          const moved = await client.messageMove(uidNumbers, trash, {
            uid: true,
          });
          deleted = moved && moved.uidMap ? Array.from(moved.uidMap.keys()) : [];
          if (deleted.length === 0) return notFound;
        }

        return { ok: true, data: { mailbox, trash, deleted } };
      }
    );
  }

  /**
   * Opens an IMAP connection, locks `mailbox`, runs `fn`, then always
   * releases the lock and logs out. IMAP errors become `{ ok: false }`.
   */
  private async withMailbox(
    user: string,
    pass: string,
    mailbox: string,
    fn: (client: ImapFlowClient) => Promise<NodeReturn>
  ): Promise<NodeReturn> {
    // Lazy remote import: IMAP needs raw TCP sockets (server runtime only).
    // webpackIgnore keeps this module out of the browser bundle.
    const { ImapFlow } = await import(
      /* webpackIgnore: true */ "npm:imapflow"
    );

    const client = new ImapFlow({
      host: GMAIL_IMAP_HOST,
      port: GMAIL_IMAP_PORT,
      secure: true,
      auth: { user, pass },
      logger: false,
    });

    let lock: { release(): void } | undefined;
    try {
      await client.connect();
      lock = await client.getMailboxLock(mailbox);
      return await fn(client);
    } catch (error: any) {
      // imapflow puts the server's reason (e.g. "Invalid credentials") in
      // responseText; error.message is often just "Command failed".
      return { ok: false, error: error.responseText || error.message };
    } finally {
      if (lock) lock.release();
      try {
        await client.logout();
      } catch {
        // Connection may already be closed (e.g. failed login).
      }
    }
  }
}

export default GmailSmtpNode;
