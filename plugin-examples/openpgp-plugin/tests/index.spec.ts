import { beforeAll, describe, expect, it } from "@jest/globals";
import OpenPgpPlugin from "../src/index";

const run = (settings: any): Promise<any> => new OpenPgpPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings } as any);
let ana: any;
let bia: any;

describe("OpenPgpPlugin", () => {
  beforeAll(async () => {
    const create = async (keyName: string) =>
      (await run({ action: "generateKey", keyName, keyEmail: `${keyName}@example.com`, passphrase: "test-pass" })).data;
    [ana, bia] = await Promise.all([create("ana"), create("bia")]);
  });

  it("encrypts for several keys, signs, decrypts and verifies", async () => {
    const encrypted = await run({ action: "encryptText", text: "hello", publicKeys: `${ana.publicKey}\n${bia.publicKey}`, privateKey: ana.privateKey, passphrase: "test-pass", alsoSign: "true" });
    expect(encrypted.data.message).toContain("BEGIN PGP MESSAGE");
    for (const { privateKey } of [ana, bia]) {
      const result = await run({ action: "decrypt", message: encrypted.data.message, privateKey, passphrase: "test-pass", publicKeys: ana.publicKey, requireSignature: "true" });
      expect(result).toMatchObject({ ok: true, data: { text: "hello", signatureValid: true } });
    }
  });

  it("refuses an unsigned message if a signature is required", async () => {
    const { data } = await run({ action: "encryptText", text: "hello", publicKeys: ana.publicKey });
    const settings = { action: "decrypt", message: data.message, privateKey: ana.privateKey, passphrase: "test-pass" };
    expect(await run(settings)).toMatchObject({ ok: true, data: { signatureValid: null } });
    expect(await run({ ...settings, requireSignature: "true" })).toMatchObject({ ok: false });
  });

  it("encrypts files with a password", async () => {
    const { data } = await run({ action: "encryptFile", file: "data:text/plain;base64,aGk=", encryptUsing: "password", password: "secret-word" });
    expect(await run({ action: "decrypt", message: data.message, encryptUsing: "password", password: "secret-word", decryptedOutput: "file" }))
      .toMatchObject({ ok: true, data: { file: { base64: "aGk=", fileName: "file.plain" } } });
    expect(await run({ action: "decrypt", message: data.message, encryptUsing: "password", password: "wrong-word" })).toMatchObject({ ok: false });
  });

  it("signs and verifies, and detects changes and other signers", async () => {
    const signed = await run({ action: "sign", text: "deal", privateKey: ana.privateKey, passphrase: "test-pass" });
    const verify = (signedMessage: string, publicKeys: string) => run({ action: "verify", signedMessage, publicKeys });
    expect(await verify(signed.data.message, ana.publicKey)).toMatchObject({ ok: true, data: { valid: true } });
    expect(await verify(signed.data.message.replace("deal", "fake"), ana.publicKey)).toMatchObject({ data: { valid: false } });
    expect(await verify(signed.data.message, bia.publicKey)).toMatchObject({ data: { valid: false } });
    const detached = await run({ action: "sign", text: "deal", signatureType: "detached", privateKey: ana.privateKey, passphrase: "test-pass" });
    expect(await run({ action: "verifyDetached", text: "deal", signature: detached.data.signature, publicKeys: ana.publicKey })).toMatchObject({ data: { valid: true } });
  });

  it("names the missing key and hides the passphrase", async () => {
    expect(await run({ action: "encryptText", text: "x" })).toEqual({ ok: false, error: '"Public keys" is required for this operation.' });
    const wrong = await run({ action: "sign", text: "x", privateKey: ana.privateKey, passphrase: "wrong-pass" });
    expect(wrong.ok).toBe(false);
    expect(wrong.error).not.toContain("wrong-pass");
  });
});
