import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type FileValue, type Values, loadFile } from "./action-plugin";
import { definition } from "./definition";

const MIME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/vnd.oasis.opendocument.text": "odt",
  "application/vnd.oasis.opendocument.spreadsheet": "ods",
  "application/vnd.oasis.opendocument.presentation": "odp",
  "text/csv": "csv",
  "text/html": "html",
  "application/xml": "xml",
  "text/xml": "xml",
  "application/json": "json",
  "text/plain": "txt",
  "text/markdown": "txt",
};
const EXTENSIONS: Record<string, string> = { htm: "html", md: "txt", markdown: "txt", log: "txt" };

class DocumentConverterPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. Each parser loads only when a file needs it, and only on the server. */
  protected async library(name: string): Promise<any> {
    switch (name) {
      case "mammoth":
        // @ts-ignore Kept out of the bundle and installed with the plugin.
        return (await import(/* webpackIgnore: true */ "mammoth")).default;
      case "xlsx":
        // @ts-ignore Kept out of the bundle and installed with the plugin.
        return import(/* webpackIgnore: true */ "read-excel-file/node");
      case "office":
        // @ts-ignore Kept out of the bundle and installed with the plugin.
        return (await import(/* webpackIgnore: true */ "officeparser")).default;
      case "pdf":
        // @ts-ignore Kept out of the bundle and installed with the plugin.
        return import(/* webpackIgnore: true */ "unpdf");
      case "csv":
        // @ts-ignore Kept out of the bundle and installed with the plugin.
        return (await import(/* webpackIgnore: true */ "papaparse")).default;
      case "xml":
        // @ts-ignore Kept out of the bundle and installed with the plugin.
        return import(/* webpackIgnore: true */ "fast-xml-parser");
    }
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    return import(/* webpackIgnore: true */ "node-html-markdown");
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const file = await loadFile(v.file);
    const fileType = v.fileType === "auto" ? detect(file) : v.fileType;
    let content: unknown;
    if (action === "toJson") content = await this.json(file, fileType, v);
    else {
      const text = (await this.text(file, fileType, action === "toMarkdown")).trim();
      content = v.maxLength ? text.slice(0, v.maxLength) : text;
    }
    return { ok: true, data: { content, fileType, fileName: file.fileName } };
  }

  private async rows(file: FileValue, fileType: string, sheet?: string): Promise<unknown[][]> {
    if (fileType === "csv") {
      const papaparse = await this.library("csv");
      return papaparse.parse(decode(file.bytes), { skipEmptyLines: true }).data;
    }
    const { default: readExcel } = await this.library("xlsx");
    return readExcel(nodeBuffer(file.bytes), sheet ? { sheet } : {});
  }

  private async json(file: FileValue, fileType: string, v: Values): Promise<unknown> {
    if (fileType === "json") return JSON.parse(decode(file.bytes));
    if (fileType === "xml") {
      const { XMLParser } = await this.library("xml");
      return new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@" }).parse(decode(file.bytes));
    }
    if (fileType !== "csv" && fileType !== "xlsx") {
      throw new Error(`A ${fileType} file cannot be converted to JSON. Use CSV, XLSX, XML or JSON.`);
    }
    const [header = [], ...rows] = await this.rows(file, fileType, v.sheet);
    if (!v.headerRow) return [header, ...rows];
    const names = header.map((name, index) => String(name ?? "").trim() || `column${index + 1}`);
    return rows.map((row) => Object.fromEntries(names.map((name, index) => [name, row[index] ?? null])));
  }

  private async text(file: FileValue, fileType: string, markdown: boolean): Promise<string> {
    switch (fileType) {
      case "docx": {
        const mammoth = await this.library("mammoth");
        const input = { buffer: nodeBuffer(file.bytes) };
        if (!markdown) return (await mammoth.extractRawText(input)).value;
        return this.htmlToMarkdown((await mammoth.convertToHtml(input)).value);
      }
      case "html": {
        const result = await this.htmlToMarkdown(decode(file.bytes));
        return markdown ? result : result.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/^#+ |\*\*/gm, "");
      }
      case "csv":
      case "xlsx": {
        const rows = await this.rows(file, fileType);
        return markdown ? table(rows) : rows.map((row) => row.map(cell).join("\t")).join("\n");
      }
      case "pdf": {
        const { extractText } = await this.library("pdf");
        const { text } = await extractText(file.bytes, { mergePages: false });
        return text.join("\n\n");
      }
      case "json":
        return markdown ? "```json\n" + JSON.stringify(JSON.parse(decode(file.bytes)), null, 2) + "\n```" : decode(file.bytes);
      case "xml":
        return markdown ? "```xml\n" + decode(file.bytes).trim() + "\n```" : decode(file.bytes);
      case "txt":
        return decode(file.bytes);
    }
    return (await this.library("office")).parseOfficeAsync(nodeBuffer(file.bytes));
  }

  private async htmlToMarkdown(html: string): Promise<string> {
    const { NodeHtmlMarkdown } = await this.library("markdown");
    return NodeHtmlMarkdown.translate(html);
  }
}

/** Uses the content first, then the MIME type, then the extension. */
function detect({ bytes, mimeType, fileName }: FileValue): string {
  if (decode(bytes.subarray(0, 5)) === "%PDF-") return "pdf";
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new Error("Old Office files (.doc, .xls, .ppt) are not supported. Save the file in the new format.");
  const extension = fileName.split(".").pop()!.toLowerCase();
  const byName = EXTENSIONS[extension] ?? (Object.values(MIME_TYPES).includes(extension) ? extension : undefined);
  const byMime = MIME_TYPES[mimeType];
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    const names = new TextDecoder("latin1").decode(bytes);
    if (names.includes("word/document.xml")) return "docx";
    if (names.includes("xl/workbook.xml")) return "xlsx";
    if (names.includes("ppt/presentation.xml")) return "pptx";
  }
  // Servers often send text/plain for CSV and other text files, so the extension is more exact.
  const type = byMime && byMime !== "txt" ? byMime : byName ?? byMime;
  if (!type) throw new Error("The file type was not recognized. Set the file type.");
  return type;
}

function decode(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function nodeBuffer(bytes: Uint8Array): any {
  const { Buffer } = globalThis as any;
  return Buffer ? Buffer.from(bytes) : bytes;
}

const cell = (value: unknown) => (value instanceof Date ? value.toISOString() : String(value ?? ""));

function table([header = [], ...rows]: unknown[][]): string {
  const line = (row: unknown[]) =>
    `| ${header.map((_, index) => cell(row[index]).replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ")).join(" | ")} |`;
  return [line(header), `| ${header.map(() => "---").join(" | ")} |`, ...rows.map(line)].join("\n");
}

export default DocumentConverterPlugin;
