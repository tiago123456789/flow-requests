# Skill: Phone Number Parser Plugin

**Name:** PhoneNumberPlugin  
**Version:** 1.0.0  
**npm package:** phone-number-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/phone-number-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/phone-number-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** PhoneNumberPlugin

---

## Description

Parse, validate and format international phone numbers. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Check a phone number from a form.
- Convert numbers to the E.164 format used by messaging APIs.

## Connection settings

This plugin needs no connection settings.

## Actions (`action`)

| Action | What it does |
|---|---|
| `parse` (default) | Parse number |
| `parseList` | Parse list of numbers |
| `findInText` | Find numbers in text |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `phoneNumber` | text | `parse` (required) | Phone number in any format. |
| `defaultCountry` | text | `parse`, `parseList`, `findInText` | Two-letter country used when the number has no country code, such as BR. |
| `phoneNumbers` | json-editor | `parseList` (required) | JSON array of phone numbers. JSON. |
| `onlyValid` | select | `parseList` | Whether to leave out invalid numbers. `true` or `false`. Default: `false`. |
| `text` | textarea | `findInText` (required) | Text content. |

## Output shape

Each number has `valid`, `input`, `e164`, `international`, `national`, `uri`, `country`, `countryCallingCode`, `nationalNumber` and `type`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.phoneNumberStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.phoneNumberStep.output.data}}` — the full result
- `{{this.state.steps.phoneNumberStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- None.
