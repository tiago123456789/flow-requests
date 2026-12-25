import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, loadFile } from "./action-plugin";
import { definition } from "./definition";

class TesseractOcrPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. Tesseract runs in a worker, so it loads only on the server. */
  protected async library(): Promise<any> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const module: any = await import(/* webpackIgnore: true */ "tesseract.js");
    return module.default ?? module;
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const image = await loadFile(v.image);
    const { createWorker } = await this.library();
    // An unhandled worker error would stop the runner, so it is collected here.
    let workerError: unknown;
    const worker = await createWorker(v.language, 1, { errorHandler: (error: unknown) => (workerError = error) });
    try {
      await worker.setParameters({
        tessedit_pageseg_mode: String(v.pageSegMode),
        ...(v.whitelist ? { tessedit_char_whitelist: v.whitelist } : {}),
      });
      const boxes = action === "findBoxes";
      const { data } = await worker.recognize(
        nodeBuffer(image.bytes),
        v.area ? { rectangle: v.area } : {},
        { text: true, blocks: boxes }
      );
      const result = { text: data.text.trim(), confidence: data.confidence };
      if (!boxes) return { ok: true, data: result };
      const items = collect(data.blocks ?? [], v.granularity)
        .filter(({ confidence }) => confidence >= v.minConfidence)
        .map(({ text, confidence, bbox }) => ({ text: text.trim(), confidence, bbox }));
      return { ok: true, data: { ...result, items } };
    } catch (error) {
      throw new Error(String((error as any)?.message ?? workerError ?? error));
    } finally {
      await worker.terminate();
    }
  }
}

/** tesseract.js accepts only a Node Buffer or a path when it runs on a server. */
function nodeBuffer(bytes: Uint8Array): unknown {
  const { Buffer } = globalThis as any;
  return Buffer ? Buffer.from(bytes) : bytes;
}

/** Blocks contain paragraphs, which contain lines, words and symbols. */
function collect(blocks: any[], granularity: string): any[] {
  let items = blocks;
  for (const level of ["paragraphs", "lines", "words", "symbols"]) {
    items = items.flatMap((item) => item[level] ?? []);
    if (level === granularity) break;
  }
  return items;
}

export default TesseractOcrPlugin;
