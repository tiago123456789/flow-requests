import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, toBase64 } from "./action-plugin";
import { definition } from "./definition";

const summarize = (message: any) => ({
  uid: message.uid,
  subject: message.envelope?.subject ?? null,
  from: message.envelope?.from ?? [],
  to: message.envelope?.to ?? [],
  date: message.envelope?.date ?? null,
  messageId: message.envelope?.messageId ?? null,
  flags: [...(message.flags ?? [])],
  size: message.size ?? null,
});

class ImapPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. IMAP needs TCP sockets, so these load only on the server. */
  protected async libraries(): Promise<{ ImapFlow: any; simpleParser: any }> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { ImapFlow } = await import(/* webpackIgnore: true */ "imapflow");
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { simpleParser } = await import(/* webpackIgnore: true */ "mailparser");
    return { ImapFlow, simpleParser };
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const { ImapFlow, simpleParser } = await this.libraries();
    const client = new ImapFlow({
      host: v.host,
      port: v.port,
      secure: v.secure,
      auth: { user: v.user, pass: v.password },
      logger: false,
    });
    // Without a listener a dropped connection would crash the runner.
    client.on("error", () => {});
    try {
      await client.connect();
      return { ok: true, data: await this.perform(client, simpleParser, action, v) };
    } catch (error: any) {
      throw new Error(error?.responseText || error?.message || String(error));
    } finally {
      await client.logout().catch(() => {});
    }
  }

  private async perform(client: any, simpleParser: any, action: string, v: Values): Promise<unknown> {
    switch (action) {
      case "listMailboxes":
        return (await client.list()).map(({ path, name, specialUse }: any) => ({
          path,
          mailboxName: name,
          specialUse: specialUse ?? null,
        }));
      case "mailboxStatus":
        return client.status(v.mailbox, { messages: true, unseen: true, recent: true, uidNext: true });
      case "createMailbox":
        return client.mailboxCreate(v.mailboxPath);
      case "appendEmail": {
        const result = await client.append(v.mailbox, v.rawMessage.replace(/\r?\n/g, "\r\n"), v.flags ?? []);
        return { uid: result?.uid ?? null, mailbox: v.mailbox };
      }
    }

    const lock = await client.getMailboxLock(v.mailbox);
    try {
      if (action === "listEmails") return await this.list(client, simpleParser, v);
      const uid = String(v.uid);
      const options = { uid: true };
      const existing = await client.fetchOne(uid, { uid: true }, options);
      if (!existing) throw new Error(`No email with UID ${uid} in ${v.mailbox}.`);

      if (action === "getEmail") {
        const message = await client.fetchOne(uid, { envelope: true, flags: true, size: true, source: true }, options);
        return { ...summarize(message), ...(await this.content(simpleParser, message.source, true)) };
      }
      let done: unknown;
      if (action === "moveEmail") done = await client.messageMove(uid, v.destination, options);
      else if (action === "copyEmail") done = await client.messageCopy(uid, v.destination, options);
      else if (action === "deleteEmail") done = await client.messageDelete(uid, options);
      else if (v.flagMode === "remove") done = await client.messageFlagsRemove(uid, v.flags, options);
      else if (v.flagMode === "set") done = await client.messageFlagsSet(uid, v.flags, options);
      else done = await client.messageFlagsAdd(uid, v.flags, options);
      if (!done) throw new Error("The server rejected the change.");
      return { uid: v.uid, done: true };
    } finally {
      lock.release();
    }
  }

  private async list(client: any, simpleParser: any, v: Values): Promise<unknown> {
    const criteria: Record<string, unknown> = {
      ...(v.unseenOnly ? { seen: false } : {}),
      ...(v.from ? { from: v.from } : {}),
      ...(v.subject ? { subject: v.subject } : {}),
      ...v.search,
    };
    if (v.since) {
      const since = new Date(v.since);
      if (Number.isNaN(since.getTime())) throw new Error("Since must be a valid date.");
      criteria.since = since;
    }
    const found = await client.search(Object.keys(criteria).length ? criteria : { all: true }, { uid: true });
    if (!Array.isArray(found)) throw new Error("The search failed.");
    const uids = found.sort((a: number, b: number) => b - a).slice(0, Math.max(0, v.limit));
    if (!uids.length) return [];

    const emails: any[] = [];
    const query = { envelope: true, flags: true, size: true, ...(v.includeBody ? { source: true } : {}) };
    for await (const message of client.fetch(uids, query, { uid: true })) {
      emails.push({
        ...summarize(message),
        ...(v.includeBody ? await this.content(simpleParser, message.source, false) : {}),
      });
    }
    return emails.sort((a, b) => b.uid - a.uid);
  }

  private async content(simpleParser: any, source: unknown, withFiles: boolean) {
    const parsed = await simpleParser(source);
    return {
      text: parsed.text ?? null,
      html: parsed.html || null,
      attachments: (parsed.attachments ?? []).map((file: any) => ({
        fileName: file.filename ?? null,
        mimeType: file.contentType,
        size: file.size,
        ...(withFiles ? { base64: toBase64(new Uint8Array(file.content)) } : {}),
      })),
    };
  }
}

export default ImapPlugin;
