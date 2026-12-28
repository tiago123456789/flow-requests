# Skill: Text Manipulation Plugin

**Name:** TextManipulationPlugin  
**Version:** 1.0.0  
**npm package:** text-manipulation-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/text-manipulation-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/text-manipulation-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** TextManipulationPlugin

---

## Description

Change, clean, split and encode text without writing code. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Trim, replace, pad, cut or change the case of text.
- Encode or decode Base64, URL or HTML text.
- Extract values with a regular expression or build a slug.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `changeCase` (default) | Change letter case |
| `trim` | Trim |
| `replace` | Find and replace |
| `extract` | Extract with regular expression |
| `substring` | Cut out part of the text |
| `split` | Split into a list |
| `join` | Join a list |
| `pad` | Pad to length |
| `repeat` | Repeat |
| `encode` | Encode |
| `decode` | Decode |
| `normalize` | Normalize Unicode |
| `removeAccents` | Remove accents |
| `stripHtml` | Remove HTML tags |
| `slugify` | Create URL slug |
| `count` | Count characters, words and lines |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `input` | textarea | most actions | Text to process. |
| `letterCase` | select | `changeCase` (required) | Target letter case. One of `upper`, `lower`, `title`, `sentence`, `camel`, `pascal`, `snake`, `kebab`, `constant`. Default: `lower`. |
| `trimSide` | select | `trim` | Which side to change. One of `both`, `start`, `end`. Default: `both`. |
| `characters` | text | `trim` | Characters to remove. Leave empty for whitespace. |
| `find` | text | `replace` (required), `extract` (required) | Text or regular expression to look for. |
| `replacement` | text | `replace` | Replacement text. Leave empty to delete matches. |
| `useRegex` | select | `replace` | Whether Find is a regular expression. `true` or `false`. Default: `false`. |
| `flags` | text | `replace`, `extract` | Regular expression flags. Default: `g`. |
| `start` | text | `substring` | First position, counted from 0. Negative counts from the end. Default: `0`. |
| `end` | text | `substring` | Position after the last character. Empty means the end of the text. |
| `separator` | text | `split`, `join`, `repeat` | Text between the parts. Use \n for a line break and \s for a space. Default: `,`. |
| `items` | text | `join` (required) | JSON array or comma-separated values to join. Comma-separated or a JSON array. |
| `targetLength` | text | `pad` (required) | Final length of the text. |
| `padText` | text | `pad` | Characters used for padding. A space when empty. |
| `padSide` | select | `pad` | Side where characters are added. One of `start`, `end`. Default: `start`. |
| `count` | text | `repeat` (required) | Number of repetitions. |
| `codec` | select | `encode` (required), `decode` (required) | Encoding format. One of `base64`, `url`, `html`. Default: `base64`. |
| `form` | select | `normalize` | Unicode normalization form. One of `NFC`, `NFD`, `NFKC`, `NFKD`. Default: `NFC`. |

## Output shape

`data` is the resulting text. `split` and `extract` return a list, and `count` returns `{ characters, words, lines }`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.textManipulationStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.textManipulationStep.output.data}}` — the full result
- `{{this.state.steps.textManipulationStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "TextManipulationPlugin",
  "name": "textManipulationStep",
  "setting": {
    "action": "changeCase",
    "input": "Hello World",
    "letterCase": "lower"
  }
}
```

## Constraints and caveats

- Runs locally; no text leaves the flow.
- Surrounding spaces in the separator, padding and replacement settings are trimmed; write \s for a space there.
