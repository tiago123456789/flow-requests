import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "OpenPgpPlugin",
  description: "Encrypt, decrypt, sign and verify text or files with OpenPGP.",
  aiDescription: "Encrypt, decrypt, sign and verify text or files with OpenPGP. Select an action, then fill in the settings that belong to it.",
  defaultAction: "encryptText",
  connection: ["publicKeys", "privateKey", "passphrase", "password"],
  requiredConnection: [],
  fields: {
    publicKeys: {
      label: "Public keys",
      info: "Armored public keys of the recipients or signer. Paste several one after another.",
      kind: "textarea",
    },
    privateKey: {
      label: "Private key",
      info: "Your armored private key.",
      secret: true,
      kind: "textarea",
    },
    passphrase: { label: "Passphrase", info: "Passphrase of the private key.", secret: true },
    password: { label: "Password", info: "Password for encryption without keys.", secret: true },
    text: { label: "Text", info: "Text to process.", kind: "textarea" },
    encryptUsing: {
      label: "Encrypt using",
      info: "What protects the message.",
      kind: "select",
      options: ["publicKeys", "password"],
      default: "publicKeys",
    },
    alsoSign: {
      label: "Also sign",
      info: "Whether to also sign with your private key.",
      kind: "boolean",
      default: "false",
    },
    file: { label: "File", info: "File to encrypt.", kind: "file" },
    message: { label: "Message", info: "Armored OpenPGP message.", kind: "textarea" },
    requireSignature: {
      label: "Require signature",
      info: "Whether to fail without a valid signature.",
      kind: "boolean",
      default: "false",
    },
    decryptedOutput: {
      label: "Decrypted output",
      info: "Return the content as text or as a Base64 file.",
      kind: "select",
      options: ["text", "file"],
      default: "text",
    },
    signatureType: {
      label: "Signature type",
      info: "Keep the signature separate or around the text.",
      kind: "select",
      options: ["cleartext", "detached"],
      default: "cleartext",
    },
    signedMessage: { label: "Signed message", info: "Cleartext signed message.", kind: "textarea" },
    signature: { label: "Signature", info: "Armored detached signature.", kind: "textarea" },
    keyName: { label: "Key name", info: "Name for the new key." },
    keyEmail: { label: "Key email", info: "Email for the new key." },
  },
  actions: {
    encryptText: {
      label: "Encrypt text",
      fields: ["text", "encryptUsing", "alsoSign"],
      required: ["text"],
    },
    encryptFile: {
      label: "Encrypt file",
      fields: ["file", "encryptUsing", "alsoSign"],
      required: ["file"],
    },
    decrypt: {
      label: "Decrypt message",
      fields: ["message", "encryptUsing", "requireSignature", "decryptedOutput"],
      required: ["message"],
    },
    sign: { label: "Sign text", fields: ["text", "signatureType"], required: ["text"] },
    verify: { label: "Verify signed text", fields: ["signedMessage"], required: ["signedMessage"] },
    verifyDetached: {
      label: "Verify detached signature",
      fields: ["text", "signature"],
      required: ["text", "signature"],
    },
    generateKey: {
      label: "Create key pair",
      fields: ["keyName", "keyEmail"],
      required: ["keyName", "keyEmail"],
    },
  },
};
