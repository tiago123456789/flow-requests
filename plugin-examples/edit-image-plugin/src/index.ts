import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, loadFile, toBase64 } from "./action-plugin";
import { definition } from "./definition";

const MIME_TYPES: Record<string, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  bmp: "image/bmp",
  gif: "image/gif",
  tiff: "image/tiff",
};
const MAX_PIXELS = 50_000_000;

class EditImagePlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. Jimp and its fonts load only on the server. */
  protected async library(): Promise<{ jimp: any; fonts: any }> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const jimp = await import(/* webpackIgnore: true */ "jimp");
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const fonts = await import(/* webpackIgnore: true */ "jimp/fonts");
    return { jimp, fonts };
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const library = await this.library();
    if (action === "create") return this.output(this.blank(library, v.width, v.height, v.color), v);

    const file = await loadFile(v.image);
    let image = await library.jimp.Jimp.read(file.bytes.slice().buffer);
    if (action === "information") {
      return { ok: true, data: { width: image.width, height: image.height, mimeType: image.mime ?? file.mimeType, size: file.bytes.length } };
    }
    if (action !== "multiStep") return this.output(await this.apply(library, image, action, v), v);

    if (!Array.isArray(v.operations)) throw new Error("Steps must be a JSON array.");
    for (const { action: step, ...settings } of v.operations) {
      const known = step !== "multiStep" && step !== "create" && step !== "information" && Object.hasOwn(this.definition.actions, step);
      if (!known) throw new Error(`Unknown step "${step}".`);
      image = await this.apply(library, image, step, { ...this.defaults(step), ...settings });
    }
    return this.output(image, v);
  }

  /** Default values of a step's settings, converted to the type each field expects. */
  private defaults(action: string): Values {
    const values: Values = {};
    for (const field of (this.definition.actions as Record<string, { fields: string[] }>)[action]!.fields) {
      const { kind, default: value } = this.definition.fields[field]!;
      if (value !== undefined) values[field] = kind === "number" ? Number(value) : value;
    }
    return values;
  }

  private blank({ jimp }: any, width: number, height: number, color: string) {
    if (!(width > 0 && height > 0) || width * height > MAX_PIXELS) throw new Error("The image size is not valid or is too large.");
    return new jimp.Jimp({ width: Math.round(width), height: Math.round(height), color: parseColor(color) });
  }

  private async apply(library: any, image: any, action: string, v: Values): Promise<any> {
    switch (action) {
      case "resize": {
        const { width: w, height: h } = v;
        if (!w && !h) throw new Error("Set a width, a height or both.");
        if ((w ?? 1) * (h ?? 1) > MAX_PIXELS) throw new Error("The image size is too large.");
        if (!w || !h) return image.resize(w ? { w } : { h });
        if (v.fit === "fill") return image.resize({ w, h });
        return v.fit === "cover" ? image.cover({ w, h }) : image.scaleToFit({ w, h });
      }
      case "crop":
        if (v.x < 0 || v.y < 0 || v.x + v.width > image.width || v.y + v.height > image.height) {
          throw new Error(`The crop area is outside the image (${image.width}x${image.height}).`);
        }
        return image.crop({ x: v.x, y: v.y, w: v.width, h: v.height });
      case "rotate":
        return image.rotate(v.degrees);
      case "blur":
        return image.blur(Math.max(1, Math.round(v.radius)));
      case "composite": {
        const overlay = await library.jimp.Jimp.read((await loadFile(v.overlay)).bytes.slice().buffer);
        return image.composite(overlay, v.x, v.y, { opacitySource: v.opacity });
      }
      case "text": {
        const path = library.fonts[`SANS_${v.fontSize}_${String(v.textColor).toUpperCase()}`];
        if (!path) throw new Error("Font size must be 8, 16, 32, 64 or 128, and the color black or white.");
        // Jimp takes Deno for a web worker and fetches the font, so it needs a file URL.
        const font = await library.jimp.loadFont(new URL(`file://${path}`).href);
        return image.print({ font, x: v.x, y: v.y, text: v.caption, ...(v.maxWidth ? { maxWidth: v.maxWidth } : {}) });
      }
      case "drawRectangle":
        return image.composite(this.blank(library, v.width, v.height, v.color), v.x, v.y);
      case "border": {
        const size = Math.max(1, Math.round(v.borderSize));
        return this.blank(library, image.width + size * 2, image.height + size * 2, v.color).composite(image, size, size);
      }
    }
    // transparent
    const target = parseColor(v.color);
    const [red, green, blue] = [target >>> 24, (target >>> 16) & 255, (target >>> 8) & 255];
    const { data } = image.bitmap;
    for (let i = 0; i < data.length; i += 4) {
      const difference = Math.max(Math.abs(data[i] - red!), Math.abs(data[i + 1] - green!), Math.abs(data[i + 2] - blue!));
      if (difference <= v.tolerance) data[i + 3] = 0;
    }
    return image;
  }

  private async output(image: any, v: Values): Promise<NodeReturn> {
    // Only "transparent" has no output format, because JPEG would lose the transparency.
    const format: string = v.outputFormat ?? "png";
    const mimeType = MIME_TYPES[format]!;
    const bytes = await image.getBuffer(mimeType, format === "jpeg" ? { quality: v.quality } : undefined);
    return {
      ok: true,
      data: { base64: toBase64(bytes), mimeType, fileName: `image.${format}`, width: image.width, height: image.height },
    };
  }
}

/** Converts #rgb, #rrggbb or #rrggbbaa to the RGBA number that Jimp uses. */
function parseColor(color: string): number {
  let hex = String(color).replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(hex)) hex = [...hex].map((digit) => digit + digit).join("");
  if (/^[0-9a-f]{6}$/i.test(hex)) hex += "ff";
  if (!/^[0-9a-f]{8}$/i.test(hex)) throw new Error(`"${color}" is not a hexadecimal color.`);
  return Number.parseInt(hex, 16);
}

export default EditImagePlugin;
