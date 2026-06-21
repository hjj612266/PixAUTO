# PixAUTO 开发计划

## 版本管理

```bash
git init
git add .
git commit -m "v0.1.0: scaffold — Vue 3 + Vite 6 + Pinia + Tailwind, component structure, AI/export stubs"
```

后续每个里程碑独立提交，版本号遵循 `v0.X.Y` 模式。每个里程碑均可独立 `npm run build` 验证通过。

---

## 里程碑清单

### Phase 0 — 项目初始化

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 1 | v0.1.0 | **Git init + 脚手架提交** — 当前完整框架入库 | 全部现有文件 |

---

### Phase 1 — Canvas 核心渲染

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 2 | v0.1.1 | **像素渲染** — `renderPixelGrid()` 将 `pixelData[][]` 绘制到 canvas，初始数据触发首次渲染 | `useCanvas.js` |
| 3 | v0.1.2 | **网格线绘制** — `renderGrid()` 在 canvas 上叠加像素分隔线，画布尺寸变化时网格自适应 | `useCanvas.js` |
| 4 | v0.1.3 | **响应式重绘** — watch pixelData / zoom / size 变化自动触发 canvas 重绘 | `PixelCanvas.vue`, `useCanvas.js` |

**验证**: 页面打开可见像素网格，切换尺寸/缩放画布正确重绘。

---

### Phase 2 — 画笔与橡皮擦

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 5 | v0.2.0 | **单击绘制** — 鼠标按下落一笔，颜色取自 toolStore.foregroundColor | `useCanvas.js` |
| 6 | v0.2.1 | **拖拽绘制** — mousemove 跟踪连续笔迹 | `useCanvas.js` |
| 7 | v0.2.2 | **橡皮擦** — activeTool 为 eraser 时将像素设为 null | `useCanvas.js` |
| 8 | v0.2.3 | **画笔大小** — brushSize > 1 时绘制 n×n 像素方块 | `useCanvas.js` |

**验证**: 在画布上手绘和擦除，切换笔刷大小生效。

---

### Phase 3 — 填充、取色、调色盘

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 9 | v0.3.0 | **取色器** — eyedropper 点击像素取其颜色设为前景色 | `usePixelEditor.js` |
| 10 | v0.3.1 | **油漆桶填充** — floodFill BFS 泛洪算法，与 activeTool 联动 | `usePixelEditor.js` |
| 11 | v0.3.2 | **预设色块** — 点击 ColorPalette 预设色块修改前景色 | `ColorPalette.vue` |
| 12 | v0.3.3 | **原生取色器** — 点击 `<input type="color">` 选择任意颜色 | `ColorPalette.vue` |

**验证**: 切换取色/填充工具功能正常，预设色块和取色器同步。

---

### Phase 4 — 画布控制

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 13 | v0.4.0 | **尺寸切换** — 下拉选择器修改 canvasSize，reinitPixelData 并重绘 | `CanvasSizeSelector.vue`, `canvasStore.js` |
| 14 | v0.4.1 | **缩放滑块** — zoom range 实时改变 canvas CSS 尺寸 | `BrushSettings.vue`, `canvasStore.js` |
| 15 | v0.4.2 | **网格开关** — showGrid 切换网格显示/隐藏 | `BrushSettings.vue`, `useCanvas.js` |
| 16 | v0.4.3 | **清空画布** — 按钮调用 clearAll() 重置所有像素 | `ToolBar.vue`, `canvasStore.js` |

**验证**: 切换尺寸/缩放不报错，网格可隐藏，清空重置正常。

---

### Phase 5 — 撤销与重做

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 17 | v0.5.0 | **历史快照推送** — 每次 draw / fill / clear 时深拷贝 pixelData 并 pushHistory | `usePixelEditor.js`, `toolStore.js` |
| 18 | v0.5.1 | **撤销** — 点击撤销从 history 恢复上一帧数据并重绘 | `ToolBar.vue`, `usePixelEditor.js` |
| 19 | v0.5.2 | **重做** — 点击重做从 history 恢复下一帧数据并重绘 | `ToolBar.vue`, `usePixelEditor.js` |

**验证**: 绘制后撤销/重做可正确切换画布状态，历史上限 50 步。

---

### Phase 6 — 导出

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 20 | v0.6.0 | **PNG 导出** — exportPixelArt 生成 PNG Blob，file-saver 触发下载 | `useExport.js`, `imageProcessor.js` |
| 21 | v0.6.1 | **格式选择** — 支持 JPEG / WebP 导出格式 | `ExportPanel.vue`, `useExport.js` |
| 22 | v0.6.2 | **透明背景** — 导出时 canvasStore.transparentBg 控制背景透明/白底 | `ExportPanel.vue`, `imageProcessor.js` |
| 23 | v0.6.3 | **缩放导出** — exportScale 滑块（1-50x）控制导出分辨率 | `ExportPanel.vue`, `useExport.js` |

**验证**: 三种格式导出文件均可正常打开，透明背景选项仅 PNG 生效。

---

### Phase 7 — AI 文字生成像素画

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 24 | v0.7.0 | **AI 文本生图请求** — textToPixelArt 调用 OpenAI 兼容 API，解析响应 image URL | `aiService.js` |
| 25 | v0.7.1 | **降采样 + 应用画布** — loadImageAsImageData → downscaleToPixel → applyAIGeneratedGrid 全链路 | `useAIGenerator.js` |
| 26 | v0.7.2 | **UI 状态管理** — 生成中按钮 disabled + 加载提示，失败展示错误信息 | `AIGenerator.vue` |

**验证**: 输入 prompt 点击生成，画布填充对应像素图案。

---

### Phase 8 — AI 图片转像素风

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 27 | v0.8.0 | **AI 图片转换请求** — imageToPixelArt 上传 base64 + API 调用 | `aiService.js` |
| 28 | v0.8.1 | **文件上传 UI** — 拖拽/点击选取图片，预览缩略图，移除按钮 | `AIGenerator.vue` |

**验证**: 上传图片后点击转换，画布得到像素版本。

---

### Phase 9 — 键盘快捷键与稳定性

| # | 版本 | 目标 | 文件 |
|---|------|------|------|
| 29 | v0.9.0 | **键盘快捷键** — P/E/G/I 切换工具，Ctrl+Z 撤销，Ctrl+Y 重做 | 新建 `useKeyboard.js` |
| 30 | v0.9.1 | **边界保护** — 空数据导出友好提示，大尺寸画布（>96）渲染帧率保障 | 各处兜底 |
| 31 | v1.0.0 | **发布稳定版** — 全功能验收，AGENTS.md 同步更新，确认无回归 | 全量验证 |

**验证**: 快捷键响应正确，边界场景不崩溃，`npm run build` 通过。

---

## 总计

**31 个原子里程碑**，每个变更量控制在 1-3 个函数或组件，可独立构建验证。

每个里程碑完成后：
```bash
git add .
git commit -m "v0.X.Y: milestone description"
npm run build    # 验证构建通过
```
