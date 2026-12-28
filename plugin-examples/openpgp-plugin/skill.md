# Skill: OpenPGP Plugin

**Name:** OpenPgpPlugin  
**Version:** 1.0.0  
**npm package:** openpgp-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/openpgp-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/openpgp-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** OpenPgpPlugin

---

## Description

Encrypt, decrypt, sign and verify text or files with OpenPGP. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Encrypt data before sending or storing it.
- Read an encrypted message.
- Sign a message or check a signature.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `publicKeys` | textarea | no | Armored public keys of the recipients or signer. Paste several one after another. |
| `privateKey` | textarea | no | Your armored private key. |
| `passphrase` | text | no | Passphrase of the private key. |
| `password` | text | no | Password for encryption without keys. |

## Actions (`action`)

| Action | What it does |
|---|---|
| `encryptText` (default) | Encrypt text |
| `encryptFile` | Encrypt file |
| `decrypt` | Decrypt message |
| `sign` | Sign text |
| `verify` | Verify signed text |
| `verifyDetached` | Verify detached signature |
| `generateKey` | Create key pair |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `text` | textarea | `encryptText` (required), `sign` (required), `verifyDetached` (required) | Text to process. |
| `encryptUsing` | select | `encryptText`, `encryptFile`, `decrypt` | What protects the message. One of `publicKeys`, `password`. Default: `publicKeys`. |
| `alsoSign` | select | `encryptText`, `encryptFile` | Whether to also sign with your private key. `true` or `false`. Default: `false`. |
| `file` | text | `encryptFile` (required) | File to encrypt. Base64 data URL or http(s) URL. |
| `message` | textarea | `decrypt` (required) | Armored OpenPGP message. |
| `requireSignature` | select | `decrypt` | Whether to fail without a valid signature. `true` or `false`. Default: `false`. |
| `decryptedOutput` | select | `decrypt` | Return the content as text or as a Base64 file. One of `text`, `file`. Default: `text`. |
| `signatureType` | select | `sign` | Keep the signature separate or around the text. One of `cleartext`, `detached`. Default: `cleartext`. |
| `signedMessage` | textarea | `verify` (required) | Cleartext signed message. |
| `signature` | textarea | `verifyDetached` (required) | Armored detached signature. |
| `keyName` | text | `generateKey` (required) | Name for the new key. |
| `keyEmail` | text | `generateKey` (required) | Email for the new key. |

## Output shape

Encryption returns `{ message }`. Decryption returns `{ text, signatureValid, signedBy }`, or a `file` in place of `text`. `verify` returns `{ valid, signedBy }`, and `ok` is `true` even when the signature is not valid.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.openpgpStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.openpgpStep.output.data}}` — the full result
- `{{this.state.steps.openpgpStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "OpenPgpPlugin",
  "name": "openpgpStep",
  "setting": {
    "action": "encryptText",
    "text": "{{this.state.steps.previous.output.data.text}}"
  }
}
```

## Constraints and caveats

- Keep credentials in environment variables, not in the flow.
