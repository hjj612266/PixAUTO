import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCanvasStore = defineStore('canvas', () => {
  // 像素尺寸（如 16, 32, 64, 128）
  const canvasSize = ref(Number(import.meta.env.VITE_DEFAULT_CANVAS_SIZE) || 32)

  // 像素数据二维数组
  const pixelData = ref([])

  // 是否显示网格
  const showGrid = ref(true)

  // 网格线颜色
  const gridColor = ref('rgba(255, 255, 255, 0.12)')

  // 是否透明背景
  const transparentBg = ref(false)

  // 背景颜色
  const bgColor = ref('#ffffff')

  // 画布缩放比例
  const zoom = ref(1)

  // 渲染版本号 — 每次像素数据变更时递增，用于触发画布重绘
  const renderVersion = ref(0)

  // 变更回调 — 由外部组件注册，用于联动历史快照等操作
  let _afterClear = null

  // 可用像素尺寸预设
  const sizePresets = [8, 16, 24, 32, 48, 64, 96, 128, 256]

  // 画布实际像素尺寸
  const pixelDimensions = computed(() => ({
    width: canvasSize.value,
    height: canvasSize.value
  }))

  function setCanvasSize(size) {
    canvasSize.value = Math.max(
      Number(import.meta.env.VITE_MIN_CANVAS_SIZE) || 8,
      Math.min(size, Number(import.meta.env.VITE_MAX_CANVAS_SIZE) || 256)
    )
    initPixelData()
  }

  function initPixelData() {
    const size = canvasSize.value
    pixelData.value = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => null)
    )
    renderVersion.value++
  }

  function setPixel(x, y, color) {
    if (x >= 0 && x < canvasSize.value && y >= 0 && y < canvasSize.value) {
      pixelData.value[y][x] = color
      renderVersion.value++
    }
  }

  function setPixelArea(x, y, color, brushSize = 1) {
    const half = Math.floor(brushSize / 2)
    const startX = x - half
    const startY = y - half
    for (let row = 0; row < brushSize; row++) {
      for (let col = 0; col < brushSize; col++) {
        setPixel(startX + col, startY + row, color)
      }
    }
  }

  function getSnapshot() {
    return pixelData.value.map(row => [...row])
  }

  function loadSnapshot(snapshot) {
    pixelData.value = snapshot
    renderVersion.value++
  }

  function fillAll(color) {
    pixelData.value = pixelData.value.map(row =>
      row.map(() => color)
    )
    renderVersion.value++
  }

  function clearAll() {
    initPixelData()
    _afterClear?.()
  }

  function onAfterClear(fn) {
    _afterClear = fn
  }

  function setTransparentBg(val) {
    transparentBg.value = val
  }

  function setZoom(val) {
    zoom.value = Math.max(0.25, Math.min(val, 32))
  }

  function setGridColor(color) {
    gridColor.value = color
    renderVersion.value++
  }

  function setBgColor(color) {
    bgColor.value = color
    renderVersion.value++
  }

  return {
    canvasSize,
    pixelData,
    showGrid,
    gridColor,
    transparentBg,
    bgColor,
    zoom,
    renderVersion,
    sizePresets,
    pixelDimensions,
    setCanvasSize,
    initPixelData,
    setPixel,
    setPixelArea,
    getSnapshot,
    loadSnapshot,
    fillAll,
    clearAll,
    setTransparentBg,
    setZoom,
    setGridColor,
    setBgColor,
    onAfterClear
  }
})
