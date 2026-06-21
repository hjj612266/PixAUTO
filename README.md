# PixAUTO — 像素画编辑器 · Pixel Art Editor

**快速生成背景透明的 PNG 像素画素材 / Quickly generate transparent-background PNG pixel art assets.**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 中文

### 安装

1. 确保已安装 [Node.js 18+](https://nodejs.org)
2. 双击 `start.bat`（首次自动安装依赖并构建）
3. 浏览器访问 `http://localhost:3500`

或手动执行：
```bash
npm install
npm run dev
```

### 快速上手

| 操作 | 快捷键 |
|------|--------|
| 画笔 | `P` |
| 橡皮擦 | `E` |
| 填充 | `G` |
| 取色 | `I` |
| 魔法擦 | `M` |
| 撤销 | `Ctrl+Z` |
| 重做 | `Ctrl+Y` |
| 笔刷大小 | `[` / `]` |

- **左侧面板**：工具 / 颜色 / 笔刷大小
- **中间画布**：像素绘制区域
- **右侧面板**：AI 生成 / 导出

### 透明背景导出

导出时勾选「透明背景」即可生成 **背景透明的 PNG 像素画**，直接用作游戏素材、图标、贴纸等。

支持导出放大倍数（1× ~ 8×），保持像素边缘锐利。

### AI 生成像素画

复制 `.env.example` 为 `.env`，填入任一 AI 服务密钥：

| 服务 | 环境变量 |
|------|----------|
| OpenAI DALL-E | `VITE_OPENAI_API_KEY` |
| 豆包 Seedream | `VITE_SEEDREAM_API_KEY` |
| 通义千问 Qwen | `VITE_QWEN_API_KEY` |

也可在运行时通过设置面板配置。

---

## English

### Installation

1. Install [Node.js 18+](https://nodejs.org)
2. Run `start.bat` (auto-installs dependencies on first run)
3. Open `http://localhost:3500`

Or manually:
```bash
npm install
npm run dev
```

### Quick Start

| Action | Shortcut |
|--------|----------|
| Pen | `P` |
| Eraser | `E` |
| Fill | `G` |
| Eyedropper | `I` |
| Magic Eraser | `M` |
| Undo | `Ctrl+Z` |
| Redo | `Ctrl+Y` |
| Brush Size | `[` / `]` |

- **Left panel** — Tools / Colors / Brush size
- **Center canvas** — Pixel drawing area
- **Right panel** — AI generation / Export

### Transparent PNG Export

Check "Transparent" when exporting to produce **PNG pixel art with alpha channel** — perfect for game sprites, icons, stickers, and other assets.

Supports scale multipliers (1× ~ 8×) with crisp pixel edges.

### AI-Powered Generation

Copy `.env.example` to `.env` and set any AI service key:

| Provider | Env Variable |
|----------|--------------|
| OpenAI DALL-E | `VITE_OPENAI_API_KEY` |
| Seedream (ByteDance) | `VITE_SEEDREAM_API_KEY` |
| Qwen (Alibaba) | `VITE_QWEN_API_KEY` |

Alternatively, configure via the settings panel at runtime.

---

### Tech Stack

Vue 3 + Vite 6 + Pinia + Tailwind CSS 3 · No TypeScript

---

© 2026 Anki Studio · [MIT License](LICENSE)
