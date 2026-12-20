import {
  NodeBase,
  NodeConfig,
  NodeInput,
  NodeReturn,
} from "core-package-mini-n8n";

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

class GmailSmtpNode extends NodeBase {
  constructor(state: any) {
    super(state);
  }

  getConfig(): NodeConfig {
    return {
      name: "GmailSmtpNode", // name === type === output.library in webpack.config.cjs
      type: "GmailSmtpNode", // name === type === output.library in webpack.config.cjs
      description:
        "Send email through Gmail SMTP or read emails through Gmail IMAP using an App Password",
      ai_description:
        "Gmail node with two actions selected by the 'action' setting. 'send': sends an email through Gmail's SMTP server (smtp.gmail.com:465), supports plain-text or HTML bodies, multiple comma-separated recipients, cc, bcc and reply-to. 'read': reads emails from a Gmail mailbox through IMAP (imap.gmail.com:993), optionally only those received since a date, newest first, up to a limit, and returns them as data.emails. Both authenticate with a Gmail address and a Google App Password. Only works when the flow runs server-side (Deno); browsers cannot open SMTP/IMAP connections.",
      properties: [
        {
          label: "Ação",
          name: "action",
          type: "select",
          required: true,
          default: "send",
          // @ts-ignore
          info: "Choose what the node does: send an email (SMTP) or read emails from a mailbox (IMAP).",
          ai_description:
            "Either 'send' (send an email) or 'read' (read emails and return them)",
          options: [
            { label: "Enviar email", value: "send" },
            { label: "Ler emails", value: "read" },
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

    const message: Record<string, string | undefined> = {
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

    // Lazy remote imports: IMAP needs raw TCP sockets (server runtime only).
    // webpackIgnore keeps these modules out of the browser bundle.
    const { ImapFlow } = await import(
      /* webpackIgnore: true */ "npm:imapflow"
    );
    const { simpleParser } = await import(
      /* webpackIgnore: true */ "npm:mailparser"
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
