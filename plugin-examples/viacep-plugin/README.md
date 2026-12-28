# ViaCEP Plugin

A Flow Requests plugin that looks up a Brazilian address from a CEP (postal
code) using the free, public [ViaCEP](https://viacep.com.br/) API. Give it a
CEP and it returns the street, neighborhood, city, state, region and official
codes (IBGE, GIA, DDD, SIAFI), ready for the next nodes in your flow.

## Library name

Use this exact value as the **Library Name** when installing the plugin in
Flow Requests:

```
ViaCepPlugin
```

- npm package: `viacep-plugin-flow-requests`
- CDN (browser): https://unpkg.com/viacep-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/viacep-plugin-flow-requests@1.0.0/dist/deno-bundle.js

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. In Flow Requests, open **Install Custom Plugins**.
3. Paste the CDN URL to `dist/bundle.js`.
4. Enter the library name `ViaCepPlugin`.
5. Click **Install**.

## Configuration

| Setting | Type | Required | Description |
|---|---|---|---|
| `cep` | text | yes | Brazilian postal code with 8 digits, hyphen optional (`01001-000` or `01001000`). Supports `{{ }}` expressions. |

No API key or environment variables are needed.

## Output

Success:

```json
{
  "ok": true,
  "data": {
    "cep": "01001-000",
    "logradouro": "Praça da Sé",
    "complemento": "lado ímpar",
    "unidade": "",
    "bairro": "Sé",
    "localidade": "São Paulo",
    "uf": "SP",
    "estado": "São Paulo",
    "regiao": "Sudeste",
    "ibge": "3550308",
    "gia": "1004",
    "ddd": "11",
    "siafi": "7107"
  }
}
```

Failure:

```json
{ "ok": false, "error": "CEP not found" }
```

If the CEP is missing or does not have 8 digits, the node throws an error
before calling the API.

## Example

```json
{
  "type": "ViaCepPlugin",
  "name": "lookupCep",
  "setting": {
    "cep": "{{ state.request.body.cep }}"
  }
}
```

Reference the city in a later node with
`{{ steps.lookupCep.output.data.localidade }}`.

## Development

- `pnpm install`: install dependencies
- `pnpm test`: run unit tests
- `pnpm run build`: produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- ViaCEP is a free public service. Avoid bulk or high-frequency lookups, or
  ViaCEP may block your IP for a while.
- A CEP that has the right format but does not exist returns
  `{ ok: false, error: "CEP not found" }`.

See `skill.md` for the machine-readable description used by AI agents.
