import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, loadFile } from "./action-plugin";
import { definition } from "./definition";

class KorDocPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. KorDoc loads only on the server. */
  protected async library(): Promise<any> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    return import(/* webpackIgnore: true */ "kordoc");
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const { bytes } = await loadFile(v.file);
    const { parse } = await this.library();
    const result = await parse(bytes.slice().buffer);
    if (!result.success) return { ok: false, error: String(result.error ?? "The document could not be read.") };
    const { fileType, metadata = null, markdown, blocks } = result;
    return { ok: true, data: { fileType, metadata, ...(action === "toBlocks" ? { blocks } : { markdown }) } };
  }
}

export default KorDocPlugin;
