import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, toBase64 } from "./action-plugin";
import { definition } from "./definition";

const DRIVE = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
const DOCS = "https://docs.googleapis.com/v1/documents";
const RESULT = "fields=id,name,webViewLink&supportsAllDrives=true";

const EXPORTS: Record<string, [mimeType: string, extension: string]> = {
  pdf: ["application/pdf", "pdf"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"],
  odt: ["application/vnd.oasis.opendocument.text", "odt"],
  markdown: ["text/markdown", "md"],
  html: ["text/html", "html"],
  txt: ["text/plain", "txt"],
};

const describe = ({ id, name, webViewLink }: any) => ({ id, name, url: webViewLink ?? `https://docs.google.com/document/d/${id}/edit` });

class GoogleDocsMarkdownPlugin extends ActionPlugin {
  protected readonly definition = definition;

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const token = await this.token(v);
    const document = encodeURIComponent(v.documentId ?? "");
    const parents = v.folderId ? [v.folderId] : undefined;
    switch (action) {
      case "createDocument": {
        const metadata = { name: v.documentTitle, mimeType: "application/vnd.google-apps.document", parents };
        const boundary = `flow-${crypto.randomUUID()}`;
        const body = [
          `--${boundary}`, "Content-Type: application/json; charset=UTF-8", "", JSON.stringify(metadata),
          `--${boundary}`, "Content-Type: text/markdown; charset=UTF-8", "", v.markdown,
          `--${boundary}--`, "",
        ].join("\r\n");
        const response = await this.request(token, "POST", `${UPLOAD}?uploadType=multipart&${RESULT}`, body, `multipart/related; boundary=${boundary}`);
        return { ok: true, data: describe(await response.json()) };
      }
      case "replaceDocument": {
        const response = await this.request(token, "PATCH", `${UPLOAD}/${document}?uploadType=media&${RESULT}`, v.markdown, "text/markdown; charset=UTF-8");
        return { ok: true, data: describe(await response.json()) };
      }
      case "appendText":
        await this.update(token, document, [{ insertText: { text: v.appendedText, endOfSegmentLocation: {} } }]);
        return { ok: true, data: describe({ id: v.documentId }) };
      case "createFromTemplate": {
        const source = encodeURIComponent(v.templateDocumentId);
        const copy = await this.request(token, "POST", `${DRIVE}/files/${source}/copy?${RESULT}`, JSON.stringify({ name: v.documentTitle, parents }));
        const file: any = await copy.json();
        const requests = Object.entries(v.replacements).map(([text, value]) => ({
          replaceAllText: { containsText: { text, matchCase: true }, replaceText: String(value ?? "") },
        }));
        if (requests.length) await this.update(token, file.id, requests);
        return { ok: true, data: describe(file) };
      }
      case "exportDocument": {
        const [mimeType, extension] = EXPORTS[v.exportFormat]!;
        const response = await this.request(token, "GET", `${DRIVE}/files/${document}/export?mimeType=${encodeURIComponent(mimeType)}`);
        return { ok: true, data: { base64: toBase64(new Uint8Array(await response.arrayBuffer())), mimeType, fileName: `document.${extension}` } };
      }
    }
    const response = await this.request(token, "GET", `${DRIVE}/about?fields=user(displayName,emailAddress)`);
    return { ok: true, data: await response.json() };
  }

  private update(token: string, documentId: string, requests: object[]) {
    return this.request(token, "POST", `${DOCS}/${documentId}:batchUpdate`, JSON.stringify({ requests }));
  }

  private async token(v: Values): Promise<string> {
    if (v.accessToken) return v.accessToken;
    if (!v.clientId || !v.clientSecret || !v.refreshToken) {
      throw new Error("Provide an access token, or a client ID, client secret and refresh token.");
    }
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: v.clientId, client_secret: v.clientSecret, refresh_token: v.refreshToken, grant_type: "refresh_token" }).toString(),
    });
    const data: any = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) throw new Error(`Google sign-in failed: ${data.error_description ?? data.error ?? response.status}`);
    return data.access_token;
  }

  private async request(token: string, method: string, url: string, body?: string, contentType = "application/json"): Promise<Response> {
    const response = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "Content-Type": contentType }) },
      ...(body === undefined ? {} : { body }),
    });
    if (!response.ok) {
      const data: any = await response.json().catch(() => ({}));
      throw new Error(`Google answered with status ${response.status}: ${data.error?.message ?? "Unknown error"}`);
    }
    return response;
  }
}

export default GoogleDocsMarkdownPlugin;
