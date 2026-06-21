# PixAUTO

Vue 3 + Vite 6 + Pinia + Tailwind 3 SPA. No test files, no lint, no TypeScript.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server at localhost:3500 (auto-opens browser) |
| `npm run build` | Production build to `dist/` |
| `npm run serve` | Serve `dist/` via Express on :3500 |
| `npm run preview` | Preview production build |
| `dev.bat` | Launches dev server in minimized window |
| `start.bat` | Build + serve production on any Windows machine |
| `pack.bat` | Build + package to `Release/PixAUTO-v{ver}.zip` |

## Packaging for distribution

`pack.bat` creates a portable zip in `Release/` containing:
- `dist/` — production static files
- `server.js` + `package.json` — Express file server
- `PixAUTO/start.bat` — launcher (copies itself for easy access)

On the target machine: unzip → run `start.bat` (requires Node.js).

## Architecture

Single-page three-column layout: left sidebar (tools + palette) → center (canvas) → right sidebar (AI + export). i18n via `localeStore` (zh/en).

### Stores (5)

- **`canvasStore`** — pixel grid (2D array of `#rrggbb` hex or `null`), canvas size, zoom, showGrid, gridColor, transparentBg, bgColor, renderVersion (bumped on every pixel change)
- **`toolStore`** — active tool (`pen`/`eraser`/`fill`/`eyedropper`/`magicEraser`), foreground/background colors, brush size (1-10), history (max 50 snapshots)
- **`aiStore`** — generation state, prompt, provider, source image, generationMode (`text2img`/`img2img`)
- **`settingsStore`** — showSettings/showAIDialog flags, apiKeys/apiModels/apiBaseUrls (reactive, localStorage overrides env vars), persist/load under `pixauto-settings` key
- **`localeStore`** — locale ('zh'|'en'), `t(key)` translation function, persisted to `pixauto-locale`

### Composables (5)

- **`useCanvas`** — mouse events, pixel hit-testing (`PIXEL_SCALE = 16`), render loop
- **`usePixelEditor`** — flood fill (BFS), eyedropper, grid application
- **`useAIGenerator`** — orchestrates AI → loadImageAsImageData(512) → downscaleToPixel → apply → pushHistory
- **`useExport`** — format/scale/transparent selection, file save via showSaveFilePicker → fallback `<a download>`
- **`useKeyboard`** — global shortcuts: P/E/G/I/M for tools, Ctrl+Z undo, Ctrl+Y / Ctrl+Shift+Z redo, `[`/`]` brush size

### AI generation pipeline

```
prompt / source image
  → aiService.textToPixelArt() or imageToPixelArt()
  → loadImageAsImageData(url, 512)  (Image → canvas → ImageData)
  → downscaleToPixel(imageData, targetSize)  (average-color box sampling → string[][])
  → apply to canvasStore.pixelData
  → pushHistory snapshot
```

Provider selected via `VITE_AI_PROVIDER` env var or UI dropdown (runtime localStorage overrides via settingsStore):

| Provider | Endpoint | Notes |
|----------|----------|-------|
| Qwen (通义千问) | DashScope async task + poll (2s间隔, 最多30轮) | `wanx-v1`, 512x512 |
| Seedream (豆包) | Ark `/images/generations` | 固定 1920x1920, `result.data[0].url` |
| OpenAI | DALL-E `/images/generations` | prompt 自动加 "Cartoon pixel art style with thick outlines" |

### Seedream / Ark quirks

- **Dev**: Vite proxy routes `/ark-api` → Ark API, `/ark-img` → TOS CDN for CORS
- **Prod**: `import.meta.env.DEV` check disabled; must deploy own proxy or use CORS-permissive key
- `proxyImageUrl()` rewrites TOS CDN URLs to `/ark-img` in dev mode

### App.vue component tree

```
AppHeader | ToolBar + ColorPalette + BrushSettings | PixelCanvas | AIGenerator + ExportPanel | SettingsDrawer + AIGenerationDialog
```

## Key conventions

- **`@/` alias** → `src/`. Import paths: `@/stores/`, `@/composables/`, `@/utils/`, `@/services/`, `@/components/`
- **CSS** in `src/assets/styles/main.css`: utility classes `.btn`, `.btn-primary`, `.btn-secondary`, `.panel`, `.panel-title`, `.input`, `.select`, `.slider`
- **Canvas pixelation**: via `.pixel-grid` class (`image-rendering: pixelated`)
- **Dark theme**: `bg-gray-950` on `<body>` in `index.html`
- **Pixel size presets**: [8, 16, 24, 32, 48, 64, 96, 128, 256], clamped to `VITE_MIN/MAX_CANVAS_SIZE`
- **Tailwind** extends `accent` color palette (`accent-400/500/600`); no plugins

## Environment

`.env` is gitignored. Copy `.env.example`. All vars prefixed `VITE_`:

| Var | Default | Purpose |
|-----|---------|---------|
| `VITE_AI_PROVIDER` | `openai` | `qwen` / `seedream` / `openai` |
| `VITE_QWEN_API_KEY` | — | DashScope API key |
| `VITE_QWEN_BASE_URL` | `https://dashscope.aliyuncs.com/api/v1` | Qwen base URL |
| `VITE_QWEN_MODEL` | `wanx-v1` | Qwen model |
| `VITE_SEEDREAM_API_KEY` | — | Seedream/Ark API key |
| `VITE_SEEDREAM_BASE_URL` | `https://ark.cn-beijing.volces.com/api/v3` | Seedream API base |
| `VITE_SEEDREAM_MODEL` | `seedream-2.0` | Seedream model |
| `VITE_OPENAI_API_KEY` | — | OpenAI API key |
| `VITE_OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI base URL |
| `VITE_OPENAI_MODEL` | `dall-e-3` | OpenAI model |
| `VITE_DEFAULT_CANVAS_SIZE` | `32` | Initial grid size |
| `VITE_MAX_CANVAS_SIZE` | `256` | Upper bound |
| `VITE_MIN_CANVAS_SIZE` | `8` | Lower bound |

Runtime settings stored in `localStorage` key `pixauto-settings` (apiKeys, apiModels, apiBaseUrls, canvasSize, aiProvider, etc.) — these override env vars at runtime.

## Known gaps

- No touch event support for mobile
- `@playwright/test` installed in `dependencies` but no test files exist
