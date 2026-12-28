import { beforeEach, describe, expect, it } from "@jest/globals";
import ImapPlugin from "../src/index";

const calls: any[] = [];
let connectError: any;

class FakeImap {
  constructor(options: any) { calls.push(["new", options]); }
  on() {}
  async connect() { if (connectError) throw connectError; }
  async logout() { calls.push(["logout"]); }
  async getMailboxLock(mailbox: string) { calls.push(["lock", mailbox]); return { release: () => calls.push(["release"]) }; }
  async search(criteria: any) { calls.push(["search", criteria]); return [1, 3, 2]; }
  async *fetch(uids: number[]) { for (const uid of [...uids].reverse()) yield { uid, envelope: { subject: `s${uid}` }, flags: new Set(["\\Seen"]), source: "raw" }; }
  async fetchOne(uid: string) { return uid === "9" ? false : { uid: Number(uid), envelope: { subject: "one" }, source: "raw" }; }
  async list() { return [{ path: "INBOX", name: "INBOX" }]; }
  async status(mailbox: string) { return { path: mailbox, messages: 3 }; }
  async mailboxCreate(path: string) { return { path, created: true }; }
  async append(...args: any[]) { calls.push(["append", ...args]); return { uid: 10 }; }
  async messageMove(...args: any[]) { calls.push(["move", ...args]); return {}; }
  async messageCopy(...args: any[]) { calls.push(["copy", ...args]); return {}; }
  async messageDelete(...args: any[]) { calls.push(["delete", ...args]); return true; }
  async messageFlagsAdd(...args: any[]) { calls.push(["flagsAdd", ...args]); return true; }
  async messageFlagsRemove(...args: any[]) { calls.push(["flagsRemove", ...args]); return true; }
  async messageFlagsSet(...args: any[]) { calls.push(["flagsSet", ...args]); return false; }
}

class TestPlugin extends ImapPlugin {
  protected override async libraries() {
    return {
      ImapFlow: FakeImap,
      simpleParser: async () => ({ text: "hi", attachments: [{ filename: "a.txt", contentType: "text/plain", size: 2, content: new Uint8Array([104, 105]) }] }),
    };
  }
}

const connection = { host: "imap.test", user: "me", password: "secret-pass" };
const run = (settings: any) =>
  new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { ...connection, ...settings } } as any);

describe("ImapPlugin", () => {
  beforeEach(() => { calls.length = 0; connectError = undefined; });

  it("lists the newest matching emails and always cleans up", async () => {
    const result = await run({ action: "listEmails", unseenOnly: "true", from: "bob", limit: "2" });
    expect(result.data.map((email: any) => email.uid)).toEqual([3, 2]);
    expect(calls[0][1]).toMatchObject({ host: "imap.test", port: 993, secure: true, auth: { user: "me", pass: "secret-pass" } });
    expect(calls).toContainEqual(["search", { seen: false, from: "bob" }]);
    expect(calls.slice(-2)).toEqual([["release"], ["logout"]]);
  });

  it("returns an email with attachments", async () => {
    const { data } = await run({ action: "getEmail", uid: "3" });
    expect(data).toMatchObject({ uid: 3, text: "hi", attachments: [{ fileName: "a.txt", base64: "aGk=" }] });
  });

  it.each([
    [{ action: "moveEmail", destination: "Done" }, ["move", "3", "Done", { uid: true }]],
    [{ action: "copyEmail", destination: "Done" }, ["copy", "3", "Done", { uid: true }]],
    [{ action: "deleteEmail" }, ["delete", "3", { uid: true }]],
    [{ action: "setFlags", flags: "\\Seen" }, ["flagsAdd", "3", ["\\Seen"], { uid: true }]],
    [{ action: "setFlags", flags: "\\Seen", flagMode: "remove" }, ["flagsRemove", "3", ["\\Seen"], { uid: true }]],
  ])("%j", async (settings, call) => {
    expect((await run({ ...settings, uid: "3" })).ok).toBe(true);
    expect(calls).toContainEqual(call);
  });

  it("handles mailbox actions", async () => {
    expect((await run({ action: "listMailboxes" })).data[0].path).toBe("INBOX");
    expect((await run({ action: "mailboxStatus" })).data.messages).toBe(3);
    expect((await run({ action: "createMailbox", mailboxPath: "New" })).data.created).toBe(true);
    await run({ action: "appendEmail", rawMessage: "Subject: x\n\nhi" });
    expect(calls).toContainEqual(["append", "INBOX", "Subject: x\r\n\r\nhi", []]);
  });

  it("reports failures without the password", async () => {
    expect(await run({ action: "getEmail", uid: "9" })).toMatchObject({ ok: false, error: expect.stringMatching(/No email/) });
    expect((await run({ action: "setFlags", uid: "3", flags: "x", flagMode: "set" })).ok).toBe(false);
    connectError = { responseText: "Bad login secret-pass" };
    expect(await run({ action: "listMailboxes" })).toEqual({ ok: false, error: "Bad login ***" });
    await expect(run({ action: "getEmail" })).rejects.toThrow(/"UID" is required/);
  });
});
