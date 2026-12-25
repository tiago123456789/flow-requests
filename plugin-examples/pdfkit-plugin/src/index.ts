import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, loadFile, toBase64 } from "./action-plugin";
import { definition } from "./definition";

class PdfKitPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. PDFKit reads its fonts from disk, so it loads only on the server. */
  protected async library(): Promise<any> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { default: PDFDocument } = await import(/* webpackIgnore: true */ "pdfkit");
    return PDFDocument;
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const PDFDocument = await this.library();
    const document = new PDFDocument({ autoFirstPage: false });
    let pages = 0;
    document.on("pageAdded", () => pages++);
    const finished = collect(document);
    // Waits for the stream only on success, so an early error must not become an unhandled rejection.
    finished.catch(() => {});

    if (action === "textToPdf") {
      document.addPage({ size: v.textPageSize, margin: v.textMargin });
      if (v.heading) document.font("Helvetica-Bold").fontSize(v.fontSize * 1.6).text(v.heading).moveDown();
      document.font("Helvetica").fontSize(v.fontSize).text(v.text);
    } else {
      if (!Array.isArray(v.images) || !v.images.length) throw new Error("Images must be a JSON array with at least one image.");
      for (const source of v.images) {
        const { bytes, fileName } = await loadFile(String(source));
        let image: any;
        try {
          image = document.openImage(nodeBuffer(bytes));
        } catch {
          throw new Error(`${fileName} is not a PNG or JPEG image.`);
        }
        const size = v.pageSize === "image" ? [image.width + v.margin * 2, image.height + v.margin * 2] : v.pageSize;
        document.addPage({ size, margin: 0 });
        const fit = [document.page.width - v.margin * 2, document.page.height - v.margin * 2];
        document.image(image, v.margin, v.margin, { fit, align: "center", valign: "center" });
      }
    }
    document.end();
    const base64 = toBase64(await finished);
    return { ok: true, data: { base64, mimeType: "application/pdf", fileName: v.fileName, pages } };
  }
}

function nodeBuffer(bytes: Uint8Array): any {
  const { Buffer } = globalThis as any;
  return Buffer ? Buffer.from(bytes) : bytes;
}

function collect(stream: any): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    stream.on("data", (chunk: Uint8Array) => chunks.push(chunk));
    stream.on("error", reject);
    stream.on("end", () => {
      const result = new Uint8Array(chunks.reduce((total, chunk) => total + chunk.length, 0));
      let offset = 0;
      for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.length;
      }
      resolve(result);
    });
  });
}

export default PdfKitPlugin;
