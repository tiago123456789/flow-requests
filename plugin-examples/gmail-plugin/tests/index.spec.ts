import GmailSmtpNode from "../src/index";

// Must match the lazy import() literal in src/index.ts.
// Virtual mock: the npm: specifier is resolved by Deno at runtime,
// so tests substitute a fake nodemailer here.
jest.mock(
  "npm:nodemailer",
  () => ({
    __esModule: true,
    default: { createTransport: jest.fn() },
  }),
  { virtual: true }
);

jest.mock("npm:imapflow", () => ({ __esModule: true, ImapFlow: jest.fn() }), {
  virtual: true,
});

jest.mock(
  "npm:mailparser",
  () => ({ __esModule: true, simpleParser: jest.fn() }),
  { virtual: true }
);

const nodemailer = jest.requireMock("npm:nodemailer").default as {
  createTransport: jest.Mock;
};
const { ImapFlow } = jest.requireMock("npm:imapflow") as { ImapFlow: jest.Mock };
const { simpleParser } = jest.requireMock("npm:mailparser") as {
  simpleParser: jest.Mock;
};

function mockTransport(sendMailImpl?: (...args: any[]) => Promise<any>) {
  const sendMail = jest.fn(
    sendMailImpl ??
      (async () => ({
        messageId: "<abc@gmail.com>",
        accepted: ["to@example.com"],
        rejected: [],
        response: "250 2.0.0 OK",
      }))
  );
  const close = jest.fn();
  nodemailer.createTransport.mockReturnValue({ sendMail, close });
  return { sendMail, close };
}

const baseSettings = {
  user: "me@gmail.com",
  appPassword: "abcd efgh ijkl mnop",
  to: "to@example.com",
  subject: "Hello",
  bodyType: "text",
  text: "Body",
};

describe("GmailSmtpNode", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("exposes the expected config", () => {
    const config = new GmailSmtpNode({}).getConfig();
    expect(config.name).toBe("GmailSmtpNode");
    expect(config.type).toBe("GmailSmtpNode");

    const byName = (n: string) => config.properties.find((p) => p.name === n);
    expect(byName("user")).toMatchObject({ type: "text", required: true });
    expect(byName("appPassword")).toMatchObject({ type: "text", required: true });
    expect(byName("to")).toMatchObject({ type: "text", required: true });
    expect(byName("subject")).toMatchObject({ type: "text", required: true });
    expect(byName("cc")).toMatchObject({ required: false });
    expect(byName("bcc")).toMatchObject({ required: false });
    expect(byName("bodyType")).toMatchObject({ type: "select", default: "text" });
    expect(byName("text")).toMatchObject({ type: "textarea", required: false });
    expect(byName("html")).toMatchObject({ type: "code-editor", required: false });

    expect(config.properties[0]!.name).toBe("action");
    expect(byName("action")).toMatchObject({
      type: "select",
      required: true,
      default: "send",
      options: [
        { label: "Enviar email", value: "send" },
        { label: "Ler emails", value: "read" },
        { label: "Deletar email", value: "delete" },
      ],
    });

    const send = { keyCheck: "action", valueExpected: "send" };
    const read = { keyCheck: "action", valueExpected: "read" };
    for (const n of ["user", "appPassword"]) {
      expect((byName(n) as any).conditionShow).toBeUndefined();
    }
    for (const n of [
      "fromName", "to", "cc", "bcc", "replyTo", "subject", "bodyType", "text", "html", "attachments",
    ]) {
      expect((byName(n) as any).conditionShow).toContainEqual(send);
    }
    expect((byName("text") as any).conditionShow).toContainEqual({
      keyCheck: "bodyType",
      valueExpected: "text",
    });
    for (const n of ["mailbox", "since", "limit"]) {
      expect((byName(n) as any).conditionShow).toEqual([read]);
      expect(byName(n)).toMatchObject({ required: false });
    }
    expect(byName("mailbox")).toMatchObject({ default: "INBOX" });
    expect(byName("limit")).toMatchObject({ type: "number", default: 10 });
    const del = { keyCheck: "action", valueExpected: "delete" };
    for (const n of ["deleteMailbox", "uid"]) {
      expect((byName(n) as any).conditionShow).toEqual([del]);
    }
    expect(byName("deleteMailbox")).toMatchObject({
      type: "text",
      required: false,
      default: "INBOX",
    });
    expect(byName("uid")).toMatchObject({ type: "text", required: true });
    for (const p of config.properties) {
      expect((p as any).info).toBeTruthy();
    }
  });

  it.each([
    ["user", "Gmail address"],
    ["appPassword", "App Password"],
    ["to", "'to' email"],
    ["subject", "subject"],
    ["text", "text body"],
  ])("throws when %s is missing", async (field, message) => {
    const settings: any = { ...baseSettings };
    delete settings[field];
    await expect(
      new GmailSmtpNode({}).execute({ settings } as any)
    ).rejects.toThrow(message);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("sends attachments built from an expression, ignoring unsupported fields", async () => {
    const { sendMail } = mockTransport();
    const content = 'title,link\r\n"Dev, $& Sênior",https://x.com';
    const node = new GmailSmtpNode({
      steps: { csv: { output: { data: { csv: content } } } },
    });
    await node.execute({
      settings: {
        ...baseSettings,
        attachments:
          '[{"filename":"jobs.csv","contentType":"text/csv","path":"/etc/passwd","content":{{JSON.stringify(this.state.steps.csv.output.data.csv).split("$").join("$$")}}}]',
      },
    } as any);
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        attachments: [
          { filename: "jobs.csv", content, contentType: "text/csv" },
        ],
      })
    );
  });

  it.each([
    ["not json", "must be valid JSON"],
    ['{"filename":"a"}', "must be a JSON array"],
    ['[{"filename":"a.csv"}]', "item 0 needs"],
    ['[{"filename":"a","content":"x","encoding":"hex"}]', "'encoding' must be"],
  ])("throws before connecting when attachments is %p", async (attachments, message) => {
    await expect(
      new GmailSmtpNode({}).execute({
        settings: { ...baseSettings, attachments },
      } as any)
    ).rejects.toThrow(message);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("throws when bodyType is html and html is missing", async () => {
    await expect(
      new GmailSmtpNode({}).execute({
        settings: { ...baseSettings, bodyType: "html" },
      } as any)
    ).rejects.toThrow("HTML body");
  });

  it("sends a plain-text email through Gmail SMTP", async () => {
    const { sendMail, close } = mockTransport();
    const result = await new GmailSmtpNode({}).execute({
      settings: { ...baseSettings, fromName: "Bot", cc: "cc@example.com" },
    } as any);

    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: "me@gmail.com", pass: "abcdefghijklmnop" },
    });
    expect(sendMail).toHaveBeenCalledWith({
      from: '"Bot" <me@gmail.com>',
      to: "to@example.com",
      cc: "cc@example.com",
      subject: "Hello",
      text: "Body",
    });
    expect(close).toHaveBeenCalled();
    expect(result).toEqual({
      ok: true,
      data: {
        messageId: "<abc@gmail.com>",
        accepted: ["to@example.com"],
        rejected: [],
        response: "250 2.0.0 OK",
      },
    });
  });

  it("sends html instead of text when bodyType is html", async () => {
    const { sendMail } = mockTransport();
    await new GmailSmtpNode({}).execute({
      settings: { ...baseSettings, bodyType: "html", html: "<b>Hi</b>" },
    } as any);

    const message = sendMail.mock.calls[0]![0];
    expect(message.html).toBe("<b>Hi</b>");
    expect(message).not.toHaveProperty("text");
    expect(message.from).toBe("me@gmail.com");
  });

  it("resolves {{ }} expressions in settings", async () => {
    const { sendMail } = mockTransport();
    const state = {
      envData: { GMAIL_APP_PASSWORD: "wxyz wxyz wxyz wxyz" },
      steps: { form: { output: { data: { email: "dyn@example.com" } } } },
    };
    await new GmailSmtpNode(state).execute({
      settings: {
        ...baseSettings,
        appPassword: "{{ this.state.envData.GMAIL_APP_PASSWORD }}",
        to: "{{ this.state.steps.form.output.data.email }}",
      },
    } as any);

    expect(nodemailer.createTransport.mock.calls[0]![0].auth.pass).toBe(
      "wxyzwxyzwxyzwxyz"
    );
    expect(sendMail.mock.calls[0]![0].to).toBe("dyn@example.com");
  });

  it("returns ok: false when sending fails and still closes the transport", async () => {
    const { close } = mockTransport(async () => {
      throw new Error("Invalid login: 535-5.7.8 Username and Password not accepted");
    });
    const result = await new GmailSmtpNode({}).execute({
      settings: baseSettings,
    } as any);

    expect(result.ok).toBe(false);
    expect(result.error).toContain("Invalid login");
    expect(close).toHaveBeenCalled();
  });

  describe("action: read", () => {
    const readSettings = {
      action: "read",
      user: "me@gmail.com",
      appPassword: "abcd efgh ijkl mnop",
    };

    function mockImap(opts: {
      uids?: number[] | false;
      messages?: Array<{ uid: number; flags?: Set<string> }>;
      connectError?: Error;
    } = {}) {
      const release = jest.fn();
      const client = {
        connect: jest.fn(async () => {
          if (opts.connectError) throw opts.connectError;
        }),
        getMailboxLock: jest.fn(async () => ({ release })),
        search: jest.fn(async () => opts.uids ?? []),
        fetch: jest.fn((uids: number[]) =>
          (async function* () {
            for (const uid of uids) {
              const m = opts.messages?.find((x) => x.uid === uid);
              yield {
                uid,
                source: `raw-${uid}`,
                flags: m?.flags ?? new Set<string>(),
              };
            }
          })()
        ),
        logout: jest.fn(async () => {}),
      };
      ImapFlow.mockImplementation(() => client);
      simpleParser.mockImplementation(async (source: string) => {
        const uid = source.replace("raw-", "");
        return {
          messageId: `<${uid}@mail>`,
          date: new Date(`2026-12-0${uid}T10:00:00Z`),
          from: { text: `Sender ${uid} <s${uid}@x.com>` },
          to: { text: "me@gmail.com" },
          subject: `Subject ${uid}`,
          text: `Body ${uid}`,
          html: false,
        };
      });
      return { client, release };
    }

    it("connects to Gmail IMAP with the stripped App Password", async () => {
      const { client, release } = mockImap({ uids: [] });
      const result = await new GmailSmtpNode({}).execute({
        settings: readSettings,
      } as any);

      expect(ImapFlow).toHaveBeenCalledWith({
        host: "imap.gmail.com",
        port: 993,
        secure: true,
        auth: { user: "me@gmail.com", pass: "abcdefghijklmnop" },
        logger: false,
      });
      expect(client.getMailboxLock).toHaveBeenCalledWith("INBOX");
      expect(client.search).toHaveBeenCalledWith({ all: true }, { uid: true });
      expect(client.fetch).not.toHaveBeenCalled();
      expect(release).toHaveBeenCalled();
      expect(client.logout).toHaveBeenCalled();
      expect(nodemailer.createTransport).not.toHaveBeenCalled();
      expect(result).toEqual({
        ok: true,
        data: { mailbox: "INBOX", total: 0, emails: [] },
      });
    });

    it("does not require send fields", async () => {
      mockImap();
      const result = await new GmailSmtpNode({}).execute({
        settings: readSettings,
      } as any);
      expect(result.ok).toBe(true);
    });

    it("filters by since, keeps the newest `limit` emails and maps them", async () => {
      const { client } = mockImap({
        uids: [1, 2, 3, 4],
        messages: [{ uid: 4, flags: new Set(["\\Seen"]) }],
      });
      const result = await new GmailSmtpNode({}).execute({
        settings: {
          ...readSettings,
          mailbox: "[Gmail]/All Mail",
          since: "2026-12-01",
          limit: 2,
        },
      } as any);

      expect(client.getMailboxLock).toHaveBeenCalledWith("[Gmail]/All Mail");
      expect(client.search).toHaveBeenCalledWith(
        { since: new Date("2026-12-01") },
        { uid: true }
      );
      expect(client.fetch).toHaveBeenCalledWith(
        [3, 4],
        { uid: true, source: true, flags: true },
        { uid: true }
      );
      expect(result.ok).toBe(true);
      expect(result.data.total).toBe(2);
      expect(result.data.emails.map((e: any) => e.uid)).toEqual([4, 3]);
      expect(result.data.emails[0]).toEqual({
        uid: 4,
        messageId: "<4@mail>",
        date: "2026-12-04T10:00:00.000Z",
        from: "Sender 4 <s4@x.com>",
        to: "me@gmail.com",
        cc: null,
        subject: "Subject 4",
        text: "Body 4",
        html: null,
        seen: true,
      });
      expect(result.data.emails[1].seen).toBe(false);
    });

    it("resolves {{ }} expressions in the since date", async () => {
      const { client } = mockImap();
      await new GmailSmtpNode({ vars: { day: "2026-11-30" } }).execute({
        settings: { ...readSettings, since: "{{ this.state.vars.day }}" },
      } as any);
      expect(client.search.mock.calls[0]![0]).toEqual({
        since: new Date("2026-11-30"),
      });
    });

    it("throws on an invalid since date", async () => {
      mockImap();
      await expect(
        new GmailSmtpNode({}).execute({
          settings: { ...readSettings, since: "not a date" },
        } as any)
      ).rejects.toThrow("Invalid 'since' date");
      expect(ImapFlow).not.toHaveBeenCalled();
    });

    it("throws on an invalid limit", async () => {
      mockImap();
      await expect(
        new GmailSmtpNode({}).execute({
          settings: { ...readSettings, limit: "0" },
        } as any)
      ).rejects.toThrow("Invalid 'limit'");
    });

    it("prefers the IMAP server responseText in errors", async () => {
      mockImap({
        connectError: Object.assign(new Error("Command failed"), {
          responseText: "Invalid credentials (Failure)",
        }),
      });
      const result = await new GmailSmtpNode({}).execute({
        settings: readSettings,
      } as any);
      expect(result).toEqual({ ok: false, error: "Invalid credentials (Failure)" });
    });

    it("returns ok: false on IMAP errors and still logs out", async () => {
      const { client, release } = mockImap({
        connectError: new Error("Invalid credentials (Failure)"),
      });
      const result = await new GmailSmtpNode({}).execute({
        settings: readSettings,
      } as any);

      expect(result).toEqual({
        ok: false,
        error: "Invalid credentials (Failure)",
      });
      expect(release).not.toHaveBeenCalled();
      expect(client.logout).toHaveBeenCalled();
    });
  });

  describe("action: delete", () => {
    const deleteSettings = {
      action: "delete",
      user: "me@gmail.com",
      appPassword: "abcd efgh ijkl mnop",
      uid: "12",
    };

    const TRASH = "[Gmail]/Lixeira";

    function mockImap(opts: {
      folders?: Array<{ path: string; specialUse?: string }>;
      moved?: number[] | false;
      deleteResult?: boolean;
      connectError?: Error;
    } = {}) {
      const release = jest.fn();
      const client = {
        connect: jest.fn(async () => {
          if (opts.connectError) throw opts.connectError;
        }),
        getMailboxLock: jest.fn(async () => ({ release })),
        list: jest.fn(async () =>
          opts.folders ?? [
            { path: "INBOX", specialUse: "\\Inbox" },
            { path: TRASH, specialUse: "\\Trash" },
          ]
        ),
        messageMove: jest.fn(async (uids: number[]) => {
          const moved = opts.moved === undefined ? uids : opts.moved;
          if (moved === false) return false;
          return {
            path: "INBOX",
            destination: TRASH,
            uidMap: new Map(moved.map((u) => [u, u + 1000])),
          };
        }),
        messageDelete: jest.fn(async () => opts.deleteResult ?? true),
        logout: jest.fn(async () => {}),
      };
      ImapFlow.mockImplementation(() => client);
      return { client, release };
    }

    it("moves the email to the \\Trash folder (localized name)", async () => {
      const { client, release } = mockImap();
      const result = await new GmailSmtpNode({}).execute({
        settings: deleteSettings,
      } as any);

      expect(ImapFlow).toHaveBeenCalledWith({
        host: "imap.gmail.com",
        port: 993,
        secure: true,
        auth: { user: "me@gmail.com", pass: "abcdefghijklmnop" },
        logger: false,
      });
      expect(client.getMailboxLock).toHaveBeenCalledWith("INBOX");
      expect(client.messageMove).toHaveBeenCalledWith([12], TRASH, {
        uid: true,
      });
      expect(client.messageDelete).not.toHaveBeenCalled();
      expect(release).toHaveBeenCalled();
      expect(client.logout).toHaveBeenCalled();
      expect(nodemailer.createTransport).not.toHaveBeenCalled();
      expect(result).toEqual({
        ok: true,
        data: { mailbox: "INBOX", trash: TRASH, deleted: [12] },
      });
    });

    it("parses comma-separated UIDs and {{ }} expressions", async () => {
      const { client } = mockImap();
      const result = await new GmailSmtpNode({ vars: { first: 12 } }).execute({
        settings: {
          ...deleteSettings,
          deleteMailbox: "[Gmail]/All Mail",
          uid: "{{ this.state.vars.first }}, 15",
        },
      } as any);

      expect(client.getMailboxLock).toHaveBeenCalledWith("[Gmail]/All Mail");
      expect(client.messageMove).toHaveBeenCalledWith([12, 15], TRASH, {
        uid: true,
      });
      expect(result.data.deleted).toEqual([12, 15]);
    });

    it("accepts a numeric uid", async () => {
      const { client } = mockImap();
      await new GmailSmtpNode({}).execute({
        settings: { ...deleteSettings, uid: 7 },
      } as any);
      expect(client.messageMove.mock.calls[0]![0]).toEqual([7]);
    });

    it("deletes permanently when the mailbox is the Trash itself", async () => {
      const { client } = mockImap();
      const result = await new GmailSmtpNode({}).execute({
        settings: { ...deleteSettings, deleteMailbox: TRASH },
      } as any);

      expect(client.messageDelete).toHaveBeenCalledWith([12], { uid: true });
      expect(client.messageMove).not.toHaveBeenCalled();
      expect(result).toEqual({
        ok: true,
        data: { mailbox: TRASH, trash: TRASH, deleted: [12] },
      });
    });

    it.each([
      [undefined, "email UID to delete"],
      ["", "email UID to delete"],
      ["abc", "Invalid 'uid'"],
      ["0", "Invalid 'uid'"],
      ["12,", "Invalid 'uid'"],
      ["1.5", "Invalid 'uid'"],
    ])("throws before connecting when uid is %p", async (uid, message) => {
      mockImap();
      await expect(
        new GmailSmtpNode({}).execute({
          settings: { ...deleteSettings, uid },
        } as any)
      ).rejects.toThrow(message);
      expect(ImapFlow).not.toHaveBeenCalled();
    });

    it("returns ok: false when there is no Trash folder", async () => {
      const { client, release } = mockImap({ folders: [{ path: "INBOX" }] });
      const result = await new GmailSmtpNode({}).execute({
        settings: deleteSettings,
      } as any);
      expect(result).toEqual({
        ok: false,
        error: "Could not find the Gmail Trash folder",
      });
      expect(client.messageMove).not.toHaveBeenCalled();
      expect(release).toHaveBeenCalled();
      expect(client.logout).toHaveBeenCalled();
    });

    it.each([[false], [[]]])(
      "returns ok: false when no email matches (move result %p)",
      async (moved) => {
        mockImap({ moved: moved as any });
        const result = await new GmailSmtpNode({}).execute({
          settings: deleteSettings,
        } as any);
        expect(result).toEqual({
          ok: false,
          error: "No email found with uid 12 in INBOX",
        });
      }
    );

    it("returns ok: false when deleting from Trash matches nothing", async () => {
      mockImap({ deleteResult: false });
      const result = await new GmailSmtpNode({}).execute({
        settings: { ...deleteSettings, deleteMailbox: TRASH },
      } as any);
      expect(result.ok).toBe(false);
      expect(result.error).toContain("No email found");
    });

    it("returns ok: false on IMAP errors using responseText and logs out", async () => {
      const { client, release } = mockImap({
        connectError: Object.assign(new Error("Command failed"), {
          responseText: "Invalid credentials (Failure)",
        }),
      });
      const result = await new GmailSmtpNode({}).execute({
        settings: deleteSettings,
      } as any);
      expect(result).toEqual({
        ok: false,
        error: "Invalid credentials (Failure)",
      });
      expect(release).not.toHaveBeenCalled();
      expect(client.logout).toHaveBeenCalled();
    });
  });
});
