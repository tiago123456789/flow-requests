import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "SshPlugin",
  description: "Run commands and transfer files on a server over SSH.",
  aiDescription: "Run commands and transfer files on a server over SSH. Select an action, then fill in the settings that belong to it.",
  defaultAction: "executeCommand",
  connection: ["host", "port", "username", "password", "privateKey", "passphrase", "hostFingerprint"],
  requiredConnection: ["host", "port", "username"],
  fields: {
    host: { label: "Host", info: "Server name or IP address." },
    port: { label: "Port", info: "SSH port.", kind: "number", default: "22" },
    username: { label: "Username", info: "SSH user name." },
    password: {
      label: "Password",
      info: "SSH password. Leave empty if you use a private key.",
      secret: true,
    },
    privateKey: {
      label: "Private key",
      info: "Private key in OpenSSH or PEM format.",
      secret: true,
      kind: "textarea",
    },
    passphrase: { label: "Passphrase", info: "Passphrase of the private key.", secret: true },
    hostFingerprint: {
      label: "Host fingerprint",
      info: "Expected SHA256 fingerprint of the server, such as SHA256:abc. Recommended.",
    },
    command: { label: "Command", info: "Command to run.", kind: "code" },
    workingDirectory: { label: "Working directory", info: "Folder in which the command runs." },
    timeout: {
      label: "Timeout",
      info: "Maximum time in milliseconds.",
      kind: "number",
      default: "60000",
    },
    file: { label: "File", info: "File to upload.", kind: "file" },
    remotePath: { label: "Remote path", info: "Path of the file or folder on the server." },
    textContent: { label: "Text content", info: "Text to save in the file.", kind: "textarea" },
  },
  actions: {
    executeCommand: {
      label: "Run command",
      fields: ["command", "workingDirectory", "timeout"],
      required: ["command"],
    },
    uploadFile: {
      label: "Upload file",
      fields: ["file", "remotePath", "timeout"],
      required: ["file", "remotePath"],
    },
    writeTextFile: {
      label: "Save text to file",
      fields: ["textContent", "remotePath", "timeout"],
      required: ["textContent", "remotePath"],
    },
    downloadFile: { label: "Download file", fields: ["remotePath", "timeout"], required: ["remotePath"] },
    listDirectory: { label: "List folder", fields: ["remotePath", "timeout"], required: ["remotePath"] },
  },
};
