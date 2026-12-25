import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, fromBase64, loadFile, toBase64 } from "./action-plugin";
import { definition } from "./definition";

const MAX_OUTPUT = 10_000_000;

class SshPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. SSH needs TCP sockets, so it loads only on the server. */
  protected async libraries(): Promise<{ Client: any }> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { default: ssh2 } = await import(/* webpackIgnore: true */ "ssh2");
    return { Client: ssh2.Client };
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    if (!v.password && !v.privateKey) throw new Error("Provide a password or a private key.");
    const upload =
      action === "uploadFile" ? (await loadFile(v.file)).bytes : action === "writeTextFile" ? new TextEncoder().encode(v.textContent) : undefined;
    const fingerprint = v.hostFingerprint ? toHex(v.hostFingerprint.replace(/^SHA256:/i, "")) : undefined;
    const { Client } = await this.libraries();
    const client = new Client();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await new Promise<NodeReturn>((resolve, reject) => {
        // Stays registered for the whole run: an unhandled "error" event would stop the runner.
        client.on("error", reject);
        client.on("close", () => reject(new Error("The server closed the connection.")));
        timer = setTimeout(() => reject(new Error(`The operation took longer than ${v.timeout} ms.`)), v.timeout);
        client.on("ready", () => this.perform(client, action, v, upload).then(resolve, reject));
        client.connect({
          host: v.host,
          port: v.port,
          username: v.username,
          password: v.password,
          privateKey: v.privateKey,
          passphrase: v.passphrase,
          readyTimeout: v.timeout,
          ...(fingerprint
            ? {
                hostHash: "sha256",
                hostVerifier: (actual: string) => {
                  const matches = actual === fingerprint;
                  if (!matches) reject(new Error("The server fingerprint does not match hostFingerprint."));
                  return matches;
                },
              }
            : {}),
        });
      });
    } finally {
      clearTimeout(timer);
      client.end();
    }
  }

  private async perform(client: any, action: string, v: Values, upload?: Uint8Array): Promise<NodeReturn> {
    if (action === "executeCommand") {
      const command = v.workingDirectory ? `cd ${quote(v.workingDirectory)} && ${v.command}` : v.command;
      // Listens inside the callback: a fast command can end before a later "await" continues.
      const result = await new Promise<CommandResult>((resolve, reject) =>
        client.exec(command, (error: unknown, stream: any) => (error ? reject(error) : readCommand(stream).then(resolve, reject)))
      );
      if (result.exitCode === 0) return { ok: true, data: result };
      return { ok: false, error: `The command ended with exit code ${result.exitCode}.`, data: result };
    }
    const sftp: any = await call((done) => client.sftp(done));
    if (upload) {
      await call((done) => sftp.writeFile(v.remotePath, nodeBuffer(upload), done));
      return { ok: true, data: { path: v.remotePath, size: upload.length } };
    }
    if (action === "downloadFile") {
      const bytes: any = await call((done) => sftp.readFile(v.remotePath, done));
      return {
        ok: true,
        data: { base64: toBase64(bytes), mimeType: "application/octet-stream", fileName: v.remotePath.split("/").pop(), size: bytes.length },
      };
    }
    const entries: any = await call((done) => sftp.readdir(v.remotePath, done));
    return {
      ok: true,
      data: entries.map(({ filename, attrs }: any) => ({
        name: filename,
        type: attrs.isDirectory() ? "directory" : attrs.isSymbolicLink() ? "link" : "file",
        size: attrs.size,
        modifiedAt: new Date(attrs.mtime * 1000).toISOString(),
      })),
    };
  }
}

const call = (run: (done: (error: unknown, value?: unknown) => void) => void) =>
  new Promise((resolve, reject) => run((error, value) => (error ? reject(error) : resolve(value))));

/** Quotes a path for a POSIX shell, so that it cannot run as a command. */
const quote = (value: string) => `'${value.replace(/'/g, "'\\''")}'`;

interface CommandResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  signal: string | null;
}

function readCommand(stream: any): Promise<CommandResult> {
  return new Promise((resolve, reject) => {
    const output = { stdout: "", stderr: "" };
    const collect = (name: "stdout" | "stderr", source: any) => {
      const decoder = new TextDecoder();
      source.on("data", (chunk: Uint8Array) => {
        output[name] += decoder.decode(chunk, { stream: true });
        if (output[name].length > MAX_OUTPUT) reject(new Error("The command returned too much output."));
      });
    };
    collect("stdout", stream);
    collect("stderr", stream.stderr);
    let exitCode: number | null = null;
    let signal: string | null = null;
    stream.on("exit", (code: number | null, name?: string) => {
      exitCode = code ?? null;
      signal = name ?? null;
    });
    stream.on("error", reject);
    stream.on("close", () => resolve({ ...output, exitCode, signal }));
  });
}

function toHex(base64: string): string {
  try {
    return [...fromBase64(base64)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  } catch {
    throw new Error("hostFingerprint must look like SHA256:abc.");
  }
}

function nodeBuffer(bytes: Uint8Array): any {
  const { Buffer } = globalThis as any;
  return Buffer ? Buffer.from(bytes) : bytes;
}

export default SshPlugin;
