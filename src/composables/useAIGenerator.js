/**
 * AI 生成组合函数
 * 协调 AI 服务调用和像素数据应用
 *
 * 流程:
 *   文字/图片 → AI 生成 512x512 卡通像素图片 → 下载为 ImageData
 *   → downscaleToPixel 降采样 → applyAIGeneratedGrid 写入画布 → 推历史快照
 */
import { useAiStore } from '@/stores/aiStore'
import { useCanvasStore } from '@/stores/canvasStore'
import { useToolStore } from '@/stores/toolStore'
import { useStatusStore } from '@/stores/statusStore'
import { useLocaleStore } from '@/stores/localeStore'
import { textToPixelArt, imageToPixelArt } from '@/services/aiService'
import { downscaleToPixel } from '@/utils/pixelProcessor'
import { loadImageAsImageData } from '@/utils/imageProcessor'

export function useAIGenerator() {
  const aiStore = useAiStore()
  const canvasStore = useCanvasStore()
  const toolStore = useToolStore()
  const statusStore = useStatusStore()
  const localeStore = useLocaleStore()

  function applyGridToCanvas(grid) {
    statusStore.setProcessing(localeStore.t('status.localProcessing'))
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        canvasStore.setPixel(col, row, grid[row][col])
      }
    }
    toolStore.pushHistory(canvasStore.getSnapshot())
  }

  async function generateFromText() {
    aiStore.setGenerating(true)
    aiStore.setError(null)
    statusStore.setProcessing(localeStore.t('status.aiGenerating'))
    try {
      const { imageUrl: _url, targetSize } = await textToPixelArt(
        aiStore.prompt,
        canvasStore.canvasSize,
        aiStore.currentProvider
      )
      statusStore.setProcessing(localeStore.t('status.localProcessing'))
      const { imageData, previewUrl } = await loadImageAsImageData(_url, 512)
      const grid = downscaleToPixel(imageData, targetSize)
      applyGridToCanvas(grid)
      aiStore.setGeneratedImage(previewUrl)
      statusStore.setReady(localeStore.t('status.aiDone'))
    } catch (err) {
      aiStore.setError(err.message || '生成失败')
      statusStore.setError(err.message || localeStore.t('status.aiGenerating'))
    } finally {
      aiStore.setGenerating(false)
    }
  }

  async function convertFromImage() {
    aiStore.setGenerating(true)
    aiStore.setError(null)
    statusStore.setProcessing(localeStore.t('status.aiConverting'))
    try {
      const { imageUrl: _url, targetSize } = await imageToPixelArt(
        aiStore.sourceImage,
        canvasStore.canvasSize,
        aiStore.currentProvider
      )
      statusStore.setProcessing(localeStore.t('status.localProcessing'))
      const { imageData, previewUrl } = await loadImageAsImageData(_url, 512)
      const grid = downscaleToPixel(imageData, targetSize)
      applyGridToCanvas(grid)
      aiStore.setGeneratedImage(previewUrl)
      statusStore.setReady(localeStore.t('status.convertDone'))
    } catch (err) {
      aiStore.setError(err.message || '转换失败')
      statusStore.setError(err.message || localeStore.t('status.aiConverting'))
    } finally {
      aiStore.setGenerating(false)
    }
  }

  return {
    generateFromText,
    convertFromImage
  }
}
