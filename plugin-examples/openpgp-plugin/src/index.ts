import type { NodeReturn } from "core-package-mini-n8n";
import * as openpgp from "openpgp";
import { ActionPlugin, type Values, loadFile, toBase64 } from "./action-plugin";
import { definition } from "./definition";

class OpenPgpPlugin extends ActionPlugin {
  protected readonly definition = definition;

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    switch (action) {
      case "encryptText":
        return this.encrypt(await openpgp.createMessage({ text: v.text }), v);
      case "encryptFile": {
        const { bytes, fileName } = await loadFile(v.file);
        return this.encrypt(await openpgp.createMessage({ binary: bytes, filename: fileName }), v);
      }
      case "decrypt":
        return this.decrypt(v);
      case "sign": {
        const signingKeys = await this.privateKey(v);
        if (v.signatureType === "detached") {
          const signature = await openpgp.sign({ message: await openpgp.createMessage({ text: v.text }), signingKeys, detached: true });
          return { ok: true, data: { signature } };
        }
        const message = await openpgp.sign({ message: await openpgp.createCleartextMessage({ text: v.text }), signingKeys });
        return { ok: true, data: { message } };
      }
      case "generateKey": {
        const { privateKey, publicKey } = await openpgp.generateKey({
          userIDs: [{ name: v.keyName, email: v.keyEmail }],
          ...(v.passphrase ? { passphrase: v.passphrase } : {}),
        });
        return { ok: true, data: { privateKey, publicKey } };
      }
    }
    const verificationKeys = await this.publicKeys(v);
    const { signatures } =
      action === "verify"
        ? await openpgp.verify({ message: await openpgp.readCleartextMessage({ cleartextMessage: v.signedMessage }), verificationKeys })
        : await openpgp.verify({
            message: await openpgp.createMessage({ text: v.text }),
            signature: await openpgp.readSignature({ armoredSignature: v.signature }),
            verificationKeys,
          });
    return { ok: true, data: await checkSignatures(signatures) };
  }

  private async encrypt(message: openpgp.Message<any>, v: Values): Promise<NodeReturn> {
    const signing = v.alsoSign ? { signingKeys: await this.privateKey(v) } : {};
    const recipient: { passwords?: string[]; encryptionKeys?: openpgp.PublicKey[] } =
      v.encryptUsing === "password" ? { passwords: [this.need(v, "password")] } : { encryptionKeys: await this.publicKeys(v) };
    const encrypted = await openpgp.encrypt({ message, ...signing, ...recipient });
    return { ok: true, data: { message: encrypted } };
  }

  private async decrypt(v: Values): Promise<NodeReturn> {
    const secret: { passwords?: string[]; decryptionKeys?: openpgp.PrivateKey } =
      v.encryptUsing === "password" ? { passwords: [this.need(v, "password")] } : { decryptionKeys: await this.privateKey(v) };
    const { data, filename, signatures } = await openpgp.decrypt({
      message: await openpgp.readMessage({ armoredMessage: v.message }),
      ...(v.publicKeys ? { verificationKeys: await this.publicKeys(v) } : {}),
      format: v.decryptedOutput === "file" ? "binary" : "utf8",
      ...secret,
    });
    const { valid, signedBy } = await checkSignatures(signatures);
    if (v.requireSignature && !valid) return { ok: false, error: "The message has no valid signature from the given public keys." };
    const content =
      typeof data === "string"
        ? { text: data }
        : { file: { base64: toBase64(data as Uint8Array), mimeType: "application/octet-stream", fileName: filename || "decrypted.bin" } };
    return { ok: true, data: { ...content, signatureValid: signatures.length ? valid : null, signedBy } };
  }

  private need(v: Values, field: string): string {
    if (v[field] === undefined) throw new Error(`"${this.definition.fields[field]!.label}" is required for this operation.`);
    return v[field];
  }

  private async publicKeys(v: Values) {
    const blocks = this.need(v, "publicKeys").match(/-----BEGIN PGP PUBLIC KEY BLOCK-----[\s\S]*?-----END PGP PUBLIC KEY BLOCK-----/g);
    if (!blocks) throw new Error("No armored public key was found.");
    return Promise.all(blocks.map((armoredKey) => openpgp.readKey({ armoredKey })));
  }

  private async privateKey(v: Values) {
    const key = await openpgp.readPrivateKey({ armoredKey: this.need(v, "privateKey") });
    return key.isDecrypted() ? key : openpgp.decryptKey({ privateKey: key, passphrase: this.need(v, "passphrase") });
  }
}

/** Valid means that every signature matches one of the given public keys. */
async function checkSignatures(signatures: { keyID: openpgp.KeyID; verified: Promise<true> }[]) {
  const results = await Promise.all(signatures.map(({ verified }) => verified.catch(() => false)));
  return { valid: results.length > 0 && results.every(Boolean), signedBy: signatures.map(({ keyID }) => keyID.toHex()) };
}

export default OpenPgpPlugin;
