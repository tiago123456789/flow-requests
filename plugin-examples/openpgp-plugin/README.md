# OpenPGP Plugin

Encrypt, decrypt, sign and verify text or files with OpenPGP. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-openpgp](https://www.npmjs.com/package/n8n-nodes-openpgp) (#92). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
OpenPgpPlugin
```

- npm package: `openpgp-plugin-flow-requests`
- CDN (browser): https://unpkg.com/openpgp-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/openpgp-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `OpenPgpPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `publicKeys` | textarea | no | Armored public keys of the recipients or signer. Paste several one after another. |
| `privateKey` | textarea | no | Your armored private key. |
| `passphrase` | text | no | Passphrase of the private key. |
| `password` | text | no | Password for encryption without keys. |

## Actions

| Action | What it does |
|---|---|
| `encryptText` (default) | Encrypt text |
| `encryptFile` | Encrypt file |
| `decrypt` | Decrypt message |
| `sign` | Sign text |
| `verify` | Verify signed text |
| `verifyDetached` | Verify detached signature |
| `generateKey` | Create key pair |

## Action settings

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

## Output

Encryption returns `{ message }`. Decryption returns `{ text, signatureValid, signedBy }`, or a `file` in place of `text`. `verify` returns `{ valid, signedBy }`, and `ok` is `true` even when the signature is not valid.

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason" }
```

Missing or invalid settings throw an error before anything runs.

## Example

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

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Keep credentials in environment variables, not in the flow.

See `skill.md` for the machine-readable description used by AI agents.
