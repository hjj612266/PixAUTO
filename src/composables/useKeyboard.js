/**
 * 键盘快捷键组合函数
 *
 * 快捷键:
 *   P/E/G/I        切换工具（画笔/橡皮擦/填充/取色）
 *   Ctrl+Z         撤销
 *   Ctrl+Y         重做
 *   Ctrl+Shift+Z   重做（备选）
 *   [ / ]          减小/增大笔刷
 */
import { onMounted, onUnmounted } from 'vue'
import { useToolStore } from '@/stores/toolStore'

export function useKeyboard() {
  const toolStore = useToolStore()

  function onKeyDown(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return

    const ctrl = e.ctrlKey || e.metaKey

    if (!ctrl) {
      const toolMap = { p: 'pen', e: 'eraser', g: 'fill', i: 'eyedropper', m: 'magicEraser' }
      const tool = toolMap[e.key.toLowerCase()]
      if (tool) {
        e.preventDefault()
        toolStore.setActiveTool(tool)
        return
      }
    }

    if (ctrl && e.key === 'z' && !e.shiftKey) {
      e.preventDefault()
      toolStore.undo()
      return
    }

    if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
      e.preventDefault()
      toolStore.redo()
      return
    }

    if (e.key === '[') {
      toolStore.setBrushSize(toolStore.brushSize - 1)
    }
    if (e.key === ']') {
      toolStore.setBrushSize(toolStore.brushSize + 1)
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeyDown))
  onUnmounted(() => window.removeEventListener('keydown', onKeyDown))
}
