# Text Manipulation Plugin

Change, clean, split and encode text without writing code. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-text-manipulation](https://www.npmjs.com/package/n8n-nodes-text-manipulation) (#7). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
TextManipulationPlugin
```

- npm package: `text-manipulation-plugin-flow-requests`
- CDN (browser): https://unpkg.com/text-manipulation-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/text-manipulation-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `TextManipulationPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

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

## Action settings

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

## Output

`data` is the resulting text. `split` and `extract` return a list, and `count` returns `{ characters, words, lines }`.

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason" }
```

Missing or invalid settings throw an error before anything runs.

## Example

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

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Runs locally; no text leaves the flow.
- Surrounding spaces in the separator, padding and replacement settings are trimmed; write \s for a space there.

See `skill.md` for the machine-readable description used by AI agents.
