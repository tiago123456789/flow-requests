import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values } from "./action-plugin";
import { definition } from "./definition";

const DELIMITERS: Record<string, string> = { comma: ",", tab: "\t", pipe: "|" };

class ToonPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Bundled with the plugin. Overridden in tests, because Jest cannot load this ES module. */
  protected async library(): Promise<{ encode: any; decode: any }> {
    return import(/* webpackMode: "eager" */ "@toon-format/toon");
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const { encode, decode } = await this.library();
    if (action === "toonToJson") {
      return { ok: true, data: decode(v.toon, { indent: v.indent, strict: v.strict, expandPaths: v.expandPaths }) };
    }
    const toon: string = encode(v.json, { delimiter: DELIMITERS[v.delimiter], indent: v.indent, keyFolding: v.keyFolding });
    return { ok: true, data: { toon, jsonLength: JSON.stringify(v.json).length, toonLength: toon.length } };
  }
}

export default ToonPlugin;
