# Phone Number Parser Plugin

Parse, validate and format international phone numbers. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@splainez/n8n-nodes-phonenumber-parser](https://www.npmjs.com/package/@splainez/n8n-nodes-phonenumber-parser) (#44). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
PhoneNumberPlugin
```

- npm package: `phone-number-plugin-flow-requests`
- CDN (browser): https://unpkg.com/phone-number-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/phone-number-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `PhoneNumberPlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `parse` (default) | Parse number |
| `parseList` | Parse list of numbers |
| `findInText` | Find numbers in text |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `phoneNumber` | text | `parse` (required) | Phone number in any format. |
| `defaultCountry` | text | `parse`, `parseList`, `findInText` | Two-letter country used when the number has no country code, such as BR. |
| `phoneNumbers` | json-editor | `parseList` (required) | JSON array of phone numbers. JSON. |
| `onlyValid` | select | `parseList` | Whether to leave out invalid numbers. `true` or `false`. Default: `false`. |
| `text` | textarea | `findInText` (required) | Text content. |

## Output

Each number has `valid`, `input`, `e164`, `international`, `national`, `uri`, `country`, `countryCallingCode`, `nationalNumber` and `type`.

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
  "type": "PhoneNumberPlugin",
  "name": "phoneNumberStep",
  "setting": {
    "action": "parse",
    "phoneNumber": "(11) 96123-4567"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- None.

See `skill.md` for the machine-readable description used by AI agents.
