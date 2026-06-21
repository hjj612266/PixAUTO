/**
 * 画布交互组合函数
 * 处理鼠标/触控事件、像素绘制、网格渲染
 */
import { ref } from 'vue'
import { useCanvasStore } from '@/stores/canvasStore'
import { useToolStore } from '@/stores/toolStore'
import { usePixelEditor } from '@/composables/usePixelEditor'

const PIXEL_SCALE = 16

export function useCanvas(canvasRef) {
  const store = useCanvasStore()
  const toolStore = useToolStore()
  const pixelEditor = usePixelEditor()
  const isDrawing = ref(false)

  function pushSnapshot() {
    toolStore.pushHistory(store.getSnapshot())
  }

  function getCanvasContext() {
    return canvasRef.value?.getContext('2d')
  }

  function getPixelFromEvent(event) {
    const canvas = canvasRef.value
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const pixelX = Math.floor((x * scaleX) / (canvas.width / store.canvasSize))
    const pixelY = Math.floor((y * scaleY) / (canvas.height / store.canvasSize))
    return { x: pixelX, y: pixelY }
  }

  function renderGrid() {
    const ctx = getCanvasContext()
    const canvas = canvasRef.value
    if (!ctx || !canvas || !store.showGrid) return

    const size = store.canvasSize
    ctx.strokeStyle = store.gridColor
    ctx.lineWidth = 1

    for (let i = 0; i <= size; i++) {
      const pos = i * PIXEL_SCALE
      ctx.beginPath()
      ctx.moveTo(pos, 0)
      ctx.lineTo(pos, canvas.height)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, pos)
      ctx.lineTo(canvas.width, pos)
      ctx.stroke()
    }
  }

  function renderPixelGrid() {
    const ctx = getCanvasContext()
    const canvas = canvasRef.value
    if (!ctx || !canvas) return

    const size = store.canvasSize
    const data = store.pixelData
    if (!data || data.length === 0) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (!store.transparentBg) {
      ctx.fillStyle = store.bgColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    for (let row = 0; row < size && row < data.length; row++) {
      const rowData = data[row]
      if (!rowData) continue
      for (let col = 0; col < size && col < rowData.length; col++) {
        const color = rowData[col]
        if (color) {
          ctx.fillStyle = color
          ctx.fillRect(col * PIXEL_SCALE, row * PIXEL_SCALE, PIXEL_SCALE, PIXEL_SCALE)
        }
      }
    }

    if (store.showGrid) {
      renderGrid()
    }
  }

  function paintAt(pixel, color) {
    if (!pixel) return
    if (toolStore.activeTool === 'eyedropper') {
      const picked = store.pixelData[pixel.y]?.[pixel.x]
      if (picked) toolStore.setForegroundColor(picked)
      return
    }
    if (toolStore.activeTool === 'fill') {
      pixelEditor.floodFill(pixel.x, pixel.y, toolStore.foregroundColor)
      return
    }
    if (toolStore.activeTool === 'magicEraser') {
      pixelEditor.floodErase(pixel.x, pixel.y)
      return
    }
    if (toolStore.activeTool === 'pen' || toolStore.activeTool === 'eraser') {
      const c = toolStore.activeTool === 'eraser' ? null : toolStore.foregroundColor
      store.setPixelArea(pixel.x, pixel.y, c, toolStore.brushSize)
    }
  }

  function handleMouseDown(event) {
    if (event.button !== 0) return
    event.preventDefault()
    isDrawing.value = true
    paintAt(getPixelFromEvent(event))
  }

  function handleMouseMove(event) {
    if (!isDrawing.value) return
    event.preventDefault()
    if (toolStore.activeTool === 'fill' || toolStore.activeTool === 'eyedropper' || toolStore.activeTool === 'magicEraser') return
    paintAt(getPixelFromEvent(event))
  }

  function handleMouseUp() {
    if (isDrawing.value) {
      isDrawing.value = false
      if (toolStore.activeTool === 'pen' || toolStore.activeTool === 'eraser' || toolStore.activeTool === 'fill' || toolStore.activeTool === 'magicEraser') {
        pushSnapshot()
      }
    }
  }

  function handleMouseLeave() {
    if (isDrawing.value && (toolStore.activeTool === 'pen' || toolStore.activeTool === 'eraser')) {
      pushSnapshot()
    }
    isDrawing.value = false
  }

  return {
    isDrawing,
    getCanvasContext,
    getPixelFromEvent,
    renderGrid,
    renderPixelGrid,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    pushSnapshot
  }
}
