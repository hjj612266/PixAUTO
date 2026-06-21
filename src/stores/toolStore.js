import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useCanvasStore } from '@/stores/canvasStore'

export const useToolStore = defineStore('tool', () => {
  // 当前工具: 'pen' | 'eraser' | 'fill' | 'eyedropper' | 'picker' | 'magicEraser'
  const activeTool = ref('pen')

  // 当前前景色
  const foregroundColor = ref('#3b82f6')

  // 当前背景色
  const backgroundColor = ref('#ffffff')

  // 画笔大小（1 = 单像素）
  const brushSize = ref(1)

  // 历史记录（撤销/重做）
  const history = ref([])
  const historyIndex = ref(-1)

  // 可用工具列表
  const tools = [
    { id: 'pen', name: '画笔', icon: '✏️', shortcut: 'P' },
    { id: 'eraser', name: '橡皮擦', icon: '🧹', shortcut: 'E' },
    { id: 'fill', name: '填充', icon: '🪣', shortcut: 'G' },
    { id: 'eyedropper', name: '取色', icon: '💉', shortcut: 'I' },
    { id: 'magicEraser', name: '魔法擦', icon: '✨', shortcut: 'M' },
  ]

  function setActiveTool(toolId) {
    activeTool.value = toolId
  }

  function setForegroundColor(color) {
    foregroundColor.value = color
  }

  function setBackgroundColor(color) {
    backgroundColor.value = color
  }

  function setBrushSize(size) {
    brushSize.value = Math.max(1, Math.min(size, 10))
  }

  function pushHistory(snapshot) {
    history.value = history.value.slice(0, historyIndex.value + 1)
    history.value.push(snapshot)
    if (history.value.length > 50) history.value.shift()
    historyIndex.value = history.value.length - 1
  }

  function undo() {
    if (historyIndex.value > 0) {
      historyIndex.value--
      const snapshot = history.value[historyIndex.value]
      if (snapshot) useCanvasStore().loadSnapshot(snapshot)
    }
  }

  function redo() {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      const snapshot = history.value[historyIndex.value]
      if (snapshot) useCanvasStore().loadSnapshot(snapshot)
    }
  }

  return {
    activeTool,
    foregroundColor,
    backgroundColor,
    brushSize,
    history,
    historyIndex,
    tools,
    setActiveTool,
    setForegroundColor,
    setBackgroundColor,
    setBrushSize,
    pushHistory,
    undo,
    redo
  }
})
