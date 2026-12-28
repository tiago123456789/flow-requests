import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, fromBase64, toBase64 } from "./action-plugin";
import { definition } from "./definition";

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0",
};

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const unescapeSeparator = (text: string) => text.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\s/g, " ");
const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
const removeAccents = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "");

const words = (text: string) =>
  text
    .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

function decodeHtml(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, entity: string) => {
    if (entity.startsWith("#")) {
      const code = /^#x/i.test(entity) ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function changeCase(text: string, letterCase: string): string {
  const parts = words(text);
  switch (letterCase) {
    case "upper":
      return text.toUpperCase();
    case "title":
      return text.replace(/[\p{L}\p{N}'’]+/gu, capitalize);
    case "sentence":
      return text.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_m, before, letter) => before + letter.toUpperCase());
    case "camel":
      return parts.map((word, i) => (i ? capitalize(word) : word.toLowerCase())).join("");
    case "pascal":
      return parts.map(capitalize).join("");
    case "snake":
      return parts.join("_").toLowerCase();
    case "kebab":
      return parts.join("-").toLowerCase();
    case "constant":
      return parts.join("_").toUpperCase();
    default:
      return text.toLowerCase();
  }
}

function trim(text: string, side: string, characters?: string): string {
  const set = characters ? `[${characters.replace(/[\]\\^-]/g, "\\$&")}]+` : "\\s+";
  if (side !== "end") text = text.replace(new RegExp(`^${set}`, "u"), "");
  if (side !== "start") text = text.replace(new RegExp(`${set}$`, "u"), "");
  return text;
}

function encode(text: string, codec: string): string {
  if (codec === "url") return encodeURIComponent(text);
  if (codec === "html") return text.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]!);
  return toBase64(new TextEncoder().encode(text));
}

function decode(text: string, codec: string): string {
  if (codec === "url") return decodeURIComponent(text);
  if (codec === "html") return decodeHtml(text);
  return new TextDecoder().decode(fromBase64(text));
}

function transform(action: string, v: Values): unknown {
  const text: string = v.input ?? "";
  const separator = unescapeSeparator(v.separator ?? ",");
  switch (action) {
    case "changeCase":
      return changeCase(text, v.letterCase);
    case "trim":
      return trim(text, v.trimSide, v.characters);
    case "replace": {
      const pattern = v.useRegex ? new RegExp(v.find, v.flags) : new RegExp(escapeRegExp(v.find), "g");
      const replacement: string = unescapeSeparator(v.replacement ?? "");
      return v.useRegex ? text.replace(pattern, replacement) : text.replace(pattern, () => replacement);
    }
    case "extract": {
      const flags = v.flags.includes("g") ? v.flags : `${v.flags}g`;
      return [...text.matchAll(new RegExp(v.find, flags))].map((match) => match[1] ?? match[0]);
    }
    case "substring":
      return text.slice(v.start, v.end);
    case "split":
      return text.split(separator);
    case "join":
      return v.items.join(separator);
    case "pad":
      return v.padSide === "end"
        ? text.padEnd(v.targetLength, unescapeSeparator(v.padText ?? " "))
        : text.padStart(v.targetLength, unescapeSeparator(v.padText ?? " "));
    case "repeat":
      if (!Number.isInteger(v.count) || v.count < 0 || v.count * text.length > 10_000_000) {
        throw new Error("Count must be a whole number, and the result at most 10 million characters.");
      }
      return Array(v.count).fill(text).join(v.separator === undefined ? "" : separator);
    case "encode":
      return encode(text, v.codec);
    case "decode":
      return decode(text, v.codec);
    case "normalize":
      return text.normalize(v.form);
    case "removeAccents":
      return removeAccents(text);
    case "stripHtml":
      return decodeHtml(
        text.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "").replace(/<[^>]+>/g, " ")
      ).replace(/\s+/g, " ").trim();
    case "slugify":
      return removeAccents(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
    default:
      return {
        characters: [...text].length,
        words: text.split(/\s+/).filter(Boolean).length,
        lines: text.split(/\r?\n/).length,
      };
  }
}

class TextManipulationPlugin extends ActionPlugin {
  protected readonly definition = definition;

  protected async run(action: string, values: Values): Promise<NodeReturn> {
    return { ok: true, data: transform(action, values) };
  }
}

export default TextManipulationPlugin;
