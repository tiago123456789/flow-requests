import { beforeEach, describe, expect, it } from "@jest/globals";
import { EventEmitter } from "node:events";
import { createHash } from "node:crypto";
import SshPlugin from "../src/index";

const calls: any[] = [];
let exitCode = 0;
let failure: Error | undefined;
const hostKey = Buffer.from("host-key");
const fingerprint = `SHA256:${createHash("sha256").update(hostKey).digest("base64").replace(/=+$/, "")}`;
const attrs = (directory: boolean) => ({ isDirectory: () => directory, isSymbolicLink: () => false, size: 5, mtime: 0 });
const sftp = {
  writeFile: (path: string, data: any, done: any) => { calls.push(["writeFile", path, String(data)]); done(); },
  readFile: (path: string, done: any) => (path === "/missing" ? done(new Error("No such file")) : done(null, Buffer.from("hi"))),
  readdir: (_: string, done: any) => done(null, [{ filename: "a", attrs: attrs(false) }, { filename: "b", attrs: attrs(true) }]),
};
class Client extends EventEmitter {
  connect(options: any) {
    calls.push(["connect", options]);
    setTimeout(() => {
      if (failure) return this.emit("error", failure);
      if (options.hostVerifier && !options.hostVerifier(createHash(options.hostHash).update(hostKey).digest("hex"))) return this.emit("error", new Error("Handshake failed"));
      this.emit("ready");
    });
  }
  exec(command: string, done: any) {
    calls.push(["exec", command]);
    const stream: any = Object.assign(new EventEmitter(), { stderr: new EventEmitter() });
    done(null, stream);
    // Fast commands end in the same tick in which the stream opens.
    stream.emit("data", Buffer.from("out"));
    stream.stderr.emit("data", Buffer.from("err"));
    stream.emit("exit", exitCode);
    stream.emit("close");
  }
  sftp(done: any) { done(null, sftp); }
  end() { calls.push(["end"]); }
}
class TestPlugin extends SshPlugin { protected override async libraries() { return { Client }; } }
const run = (settings: any): Promise<any> =>
  new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { host: "server.test", username: "app", password: "secret-pass", ...settings } } as any);

describe("SshPlugin", () => {
  beforeEach(() => { calls.length = 0; exitCode = 0; failure = undefined; });

  it("runs a command and disconnects", async () => {
    expect(await run({ action: "executeCommand", command: "ls", workingDirectory: "/it's here" }))
      .toEqual({ ok: true, data: { stdout: "out", stderr: "err", exitCode: 0, signal: null } });
    expect(calls[0][1]).toMatchObject({ host: "server.test", port: 22, username: "app", password: "secret-pass" });
    expect(calls[1]).toEqual(["exec", "cd '/it'\\''s here' && ls"]);
    expect(calls.at(-1)).toEqual(["end"]);
  });

  it("reports a failed command with its output", async () => {
    exitCode = 2;
    expect(await run({ action: "executeCommand", command: "x" })).toMatchObject({ ok: false, error: "The command ended with exit code 2.", data: { stderr: "err" } });
  });

  it("transfers and lists files", async () => {
    expect(await run({ action: "uploadFile", file: "data:text/plain;base64,aGk=", remotePath: "/a" })).toEqual({ ok: true, data: { path: "/a", size: 2 } });
    await run({ action: "writeTextFile", textContent: "olá", remotePath: "/b" });
    expect(calls.filter(([name]) => name === "writeFile")).toEqual([["writeFile", "/a", "hi"], ["writeFile", "/b", "olá"]]);
    expect(await run({ action: "downloadFile", remotePath: "/dir/a.txt" })).toMatchObject({ data: { base64: "aGk=", fileName: "a.txt", size: 2 } });
    expect(await run({ action: "listDirectory", remotePath: "/" })).toMatchObject({ data: [{ name: "a", type: "file" }, { name: "b", type: "directory" }] });
    expect(await run({ action: "downloadFile", remotePath: "/missing" })).toEqual({ ok: false, error: "No such file" });
  });

  it("checks the server fingerprint", async () => {
    expect(await run({ action: "executeCommand", command: "ls", hostFingerprint: fingerprint })).toMatchObject({ ok: true });
    expect(await run({ action: "executeCommand", command: "ls", hostFingerprint: "SHA256:b3RoZXI" })).toMatchObject({ ok: false, error: "The server fingerprint does not match hostFingerprint." });
  });

  it("hides the password and requires credentials", async () => {
    failure = new Error("denied for secret-pass");
    expect(await run({ action: "executeCommand", command: "ls" })).toEqual({ ok: false, error: "denied for ***" });
    expect(await run({ action: "executeCommand", command: "ls", password: "" })).toMatchObject({ ok: false, error: "Provide a password or a private key." });
  });
});
