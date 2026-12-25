# SSH Plugin

Run commands and transfer files on a server over SSH. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-sshv2](https://www.npmjs.com/package/n8n-nodes-sshv2) (#56). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
SshPlugin
```

- npm package: `ssh-plugin-flow-requests`
- CDN (browser): https://unpkg.com/ssh-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/ssh-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `SshPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `host` | text | yes | Server name or IP address. |
| `port` | text | yes | SSH port. Default: `22`. |
| `username` | text | yes | SSH user name. |
| `password` | text | no | SSH password. Leave empty if you use a private key. |
| `privateKey` | textarea | no | Private key in OpenSSH or PEM format. |
| `passphrase` | text | no | Passphrase of the private key. |
| `hostFingerprint` | text | no | Expected SHA256 fingerprint of the server, such as SHA256:abc. Recommended. |

## Actions

| Action | What it does |
|---|---|
| `executeCommand` (default) | Run command |
| `uploadFile` | Upload file |
| `writeTextFile` | Save text to file |
| `downloadFile` | Download file |
| `listDirectory` | List folder |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `command` | code-editor | `executeCommand` (required) | Command to run. |
| `workingDirectory` | text | `executeCommand` | Folder in which the command runs. |
| `timeout` | text | `executeCommand`, `uploadFile`, `writeTextFile`, `downloadFile`, `listDirectory` | Maximum time in milliseconds. Default: `60000`. |
| `file` | text | `uploadFile` (required) | File to upload. Base64 data URL or http(s) URL. |
| `remotePath` | text | `uploadFile` (required), `writeTextFile` (required), `downloadFile` (required), `listDirectory` (required) | Path of the file or folder on the server. |
| `textContent` | textarea | `writeTextFile` (required) | Text to save in the file. |

## Output

`executeCommand` returns `{ stdout, stderr, exitCode }`, and `ok` is `false` when the exit code is not 0.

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
  "type": "SshPlugin",
  "name": "sshStep",
  "setting": {
    "action": "executeCommand",
    "host": "{{this.state.envData.SSH_HOST}}",
    "port": "22",
    "username": "your-username",
    "command": "{{this.state.steps.previous.output.data.command}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.
- Commands run with all the rights of the SSH user. Do not build commands from untrusted input.
- Without `hostFingerprint` the identity of the server is not checked.

See `skill.md` for the machine-readable description used by AI agents.
