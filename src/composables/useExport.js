/**
 * 导出功能组合函数
 * 支持导出为 PNG/JPEG/WebP，可选透明背景
 *
 * 保存方式优先级:
 *   1. showSaveFilePicker (File System Access API) — 用户选择路径
 *   2. <a download> 回退 — 触发浏览器下载对话框
 */
import { ref } from 'vue'
import { useCanvasStore } from '@/stores/canvasStore'
import { exportPixelArt } from '@/utils/imageProcessor'

export function useExport() {
  const canvasStore = useCanvasStore()
  const exportFormat = ref('png')
  const exportScale = ref(10)
  const showExportDialog = ref(false)

  const formatOptions = [
    { value: 'png', label: 'PNG (支持透明)' },
    { value: 'jpeg', label: 'JPEG' },
    { value: 'webp', label: 'WebP' }
  ]

  const mimeMap = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' }

  async function downloadBlob(blob, filename) {
    // 优先使用 File System Access API (Chrome/Edge)
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: exportFormat.value.toUpperCase(),
            accept: { [mimeMap[exportFormat.value]]: [`.${exportFormat.value}`] },
          }],
        })
        const writable = await handle.createWritable()
        await writable.write(blob)
        await writable.close()
        return
      } catch (err) {
        if (err.name === 'AbortError') return
      }
    }
    // 回退: 创建 <a> 元素触发下载
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  async function doExport() {
    const blob = await exportPixelArt(
      canvasStore.pixelData,
      exportScale.value,
      exportFormat.value,
      canvasStore.transparentBg
    )
    const filename = `pixauto_${canvasStore.canvasSize}x${canvasStore.canvasSize}.${exportFormat.value}`
    await downloadBlob(blob, filename)
  }

  function openExportDialog() {
    showExportDialog.value = true
  }

  function closeExportDialog() {
    showExportDialog.value = false
  }

  return {
    exportFormat,
    exportScale,
    showExportDialog,
    formatOptions,
    doExport,
    openExportDialog,
    closeExportDialog
  }
}
