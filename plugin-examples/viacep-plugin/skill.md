# Skill: ViaCEP Plugin

**Name:** ViaCepPlugin
**Version:** 1.0.0
**npm package:** viacep-plugin-flow-requests
**CDN (browser):** https://unpkg.com/viacep-plugin-flow-requests@1.0.0/dist/bundle.js
**CDN (server):** https://unpkg.com/viacep-plugin-flow-requests@1.0.0/dist/deno-bundle.js
**Library name:** ViaCepPlugin

---

## Description

Looks up a Brazilian address from a CEP (postal code) using the public ViaCEP
API (`https://viacep.com.br/ws/{cep}/json/`). No authentication is needed. The
node accepts an 8-digit CEP, with or without a hyphen, and returns the street
(logradouro), complement, unit, neighborhood (bairro), city (localidade),
state abbreviation (uf), state name (estado), region (regiao), and the IBGE,
GIA, DDD and SIAFI codes.

---

## When to use this plugin

- Fill in a full address from a CEP that a form or webhook received.
- Check that a CEP exists before saving a customer or order.
- Get the city, state or DDD (phone area code) of a CEP for routing, shipping
  rules or notifications.

---

## Node properties (settings)

| Property name | Type | Required | Description |
|---|---|---|---|
| `cep` | text | yes | Brazilian postal code, 8 digits, hyphen optional (e.g. `01001-000` or `01001000`). Non-digit characters are removed before the lookup. Supports `{{ }}` expressions. |

---

## Output shape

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

| Field | Meaning |
|---|---|
| `cep` | CEP formatted as `00000-000` |
| `logradouro` | Street name |
| `complemento` | Complement (e.g. side of the street, number range); may be empty |
| `unidade` | Unit; usually empty |
| `bairro` | Neighborhood |
| `localidade` | City |
| `uf` | State abbreviation (e.g. `SP`) |
| `estado` | State name |
| `regiao` | Region of Brazil (e.g. `Sudeste`) |
| `ibge` | IBGE city code |
| `gia` | GIA code (São Paulo state only; may be empty) |
| `ddd` | Phone area code |
| `siafi` | SIAFI city code |

Failure:

```json
{ "ok": false, "error": "CEP not found" }
```

Other failure messages: `"ViaCEP request failed with status <code>"`, or a
network error message.

The node **throws** (it does not return `ok: false`) when `cep` is missing
(`"You must provide a CEP"`) or does not have 8 digits
(`"Invalid CEP: must contain 8 digits"`).

---

## How to reference output in downstream nodes

- `{{ steps.lookupCep.output.ok }}`: `true` when the address was found
- `{{ steps.lookupCep.output.data.logradouro }}`: street
- `{{ steps.lookupCep.output.data.localidade }}`: city
- `{{ steps.lookupCep.output.data.uf }}`: state abbreviation
- `{{ steps.lookupCep.output.data.ddd }}`: phone area code

Use a Condition node on `{{ steps.lookupCep.output.ok }}` to handle unknown
CEPs.

---

## Example flow snippet

```json
{
  "type": "ViaCepPlugin",
  "name": "lookupCep",
  "setting": {
    "cep": "{{ state.request.body.cep }}"
  }
}
```

With `cep` = `01001-000`, the output is the success shape shown above.

---

## Constraints and caveats

- Public, free API with no key. Avoid bulk or high-frequency lookups; ViaCEP
  may temporarily block IPs that send too many requests.
- Only lookup by CEP is supported, not the search by state/city/street.
- A well-formed CEP that does not exist returns
  `{ ok: false, error: "CEP not found" }`.
