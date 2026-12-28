# Skill: SSH Plugin

**Name:** SshPlugin  
**Version:** 1.0.0  
**npm package:** ssh-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/ssh-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/ssh-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** SshPlugin

---

## Description

Run commands and transfer files on a server over SSH. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Run a script on a server.
- Upload or download a file over SFTP.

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

## Actions (`action`)

| Action | What it does |
|---|---|
| `executeCommand` (default) | Run command |
| `uploadFile` | Upload file |
| `writeTextFile` | Save text to file |
| `downloadFile` | Download file |
| `listDirectory` | List folder |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `command` | code-editor | `executeCommand` (required) | Command to run. |
| `workingDirectory` | text | `executeCommand` | Folder in which the command runs. |
| `timeout` | text | `executeCommand`, `uploadFile`, `writeTextFile`, `downloadFile`, `listDirectory` | Maximum time in milliseconds. Default: `60000`. |
| `file` | text | `uploadFile` (required) | File to upload. Base64 data URL or http(s) URL. |
| `remotePath` | text | `uploadFile` (required), `writeTextFile` (required), `downloadFile` (required), `listDirectory` (required) | Path of the file or folder on the server. |
| `textContent` | textarea | `writeTextFile` (required) | Text to save in the file. |

## Output shape

`executeCommand` returns `{ stdout, stderr, exitCode }`, and `ok` is `false` when the exit code is not 0.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.sshStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.sshStep.output.data}}` — the full result
- `{{this.state.steps.sshStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.
- Commands run with all the rights of the SSH user. Do not build commands from untrusted input.
- Without `hostFingerprint` the identity of the server is not checked.
