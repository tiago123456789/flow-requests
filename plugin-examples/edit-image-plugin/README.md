# Edit Image Plugin

Resize, crop, rotate, blur, combine and write on images. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-edit-image-plus](https://www.npmjs.com/package/n8n-nodes-edit-image-plus) (#42). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
EditImagePlugin
```

- npm package: `edit-image-plugin-flow-requests`
- CDN (browser): https://unpkg.com/edit-image-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/edit-image-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `EditImagePlugin`.
5. Click **Install**.

## Connection settings

This plugin needs no connection settings.

## Actions

| Action | What it does |
|---|---|
| `information` | Get image information |
| `resize` (default) | Resize |
| `crop` | Crop |
| `rotate` | Rotate |
| `blur` | Blur |
| `composite` | Place image on top |
| `text` | Write text |
| `drawRectangle` | Draw rectangle |
| `border` | Add border |
| `transparent` | Make color transparent |
| `create` | Create blank image |
| `multiStep` | Run several steps |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `image` | text | most actions | Image file: PNG, JPEG, BMP, GIF or TIFF. Base64 data URL or http(s) URL. |
| `width` | text | `resize`, `crop` (required), `drawRectangle` (required), `create` (required) | Width in pixels. |
| `height` | text | `resize`, `crop` (required), `drawRectangle` (required), `create` (required) | Height in pixels. |
| `fit` | select | `resize` | How the image fits the size. One of `contain`, `cover`, `fill`. Default: `contain`. |
| `outputFormat` | select | `resize`, `crop`, `rotate`, `blur`, `composite`, `text`, `drawRectangle`, `border`, `create`, `multiStep` | File format of the result. One of `png`, `jpeg`, `bmp`, `gif`, `tiff`. Default: `png`. |
| `quality` | text | `resize`, `crop`, `rotate`, `blur`, `composite`, `text`, `drawRectangle`, `border`, `create`, `multiStep` | JPEG quality, from 1 to 100. Default: `90`. |
| `x` | text | `crop`, `composite`, `text`, `drawRectangle` | Pixels from the left. Default: `0`. |
| `y` | text | `crop`, `composite`, `text`, `drawRectangle` | Pixels from the top. Default: `0`. |
| `degrees` | text | `rotate` | Degrees to rotate. Default: `90`. |
| `radius` | text | `blur` | Blur strength in pixels. Default: `5`. |
| `overlay` | text | `composite` (required) | Image to place on top. Base64 data URL or http(s) URL. |
| `opacity` | text | `composite` | Opacity, from 0 to 1. Default: `1`. |
| `caption` | text | `text` (required) | Text to write. |
| `fontSize` | select | `text` | Size of the text. One of `8`, `16`, `32`, `64`, `128`. Default: `32`. |
| `textColor` | select | `text` | Color of the text. One of `black`, `white`. Default: `black`. |
| `maxWidth` | text | `text` | Width at which the text wraps. |
| `color` | text | `drawRectangle`, `border`, `transparent`, `create` | Hexadecimal color, such as #ff0000. Default: `#000000`. |
| `borderSize` | text | `border` | Width of the border in pixels. Default: `10`. |
| `tolerance` | text | `transparent` | How different a color can be, from 0 to 255. Default: `10`. |
| `operations` | json-editor | `multiStep` (required) | JSON array such as [{"action":"resize","width":300},{"action":"blur","radius":2}]. JSON. |

## Output

`data` is `{ base64, mimeType, fileName, width, height }`. `information` returns `{ width, height, mimeType, size }`.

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
  "type": "EditImagePlugin",
  "name": "editImageStep",
  "setting": {
    "action": "resize",
    "image": "{{this.state.steps.previous.output.data.image}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Uses Jimp instead of GraphicsMagick. The shear, circle and line operations and custom fonts of the n8n node are not available.

See `skill.md` for the machine-readable description used by AI agents.
