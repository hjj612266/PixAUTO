/**
 * 图片处理工具
 * 负责图片加载、格式转换等
 */

/**
 * 加载图片为 ImageData
 * @param {string} src - 图片 URL 或 base64
 * @param {number} [size=512] - 目标尺寸
 * @returns {Promise<ImageData>}
 */
export function loadImageAsImageData(src, size = 512) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      const scale = Math.min(size / img.width, size / img.height)
      const drawW = img.width * scale
      const drawH = img.height * scale
      const ox = (size - drawW) / 2
      const oy = (size - drawH) / 2
      ctx.drawImage(img, ox, oy, drawW, drawH)
      resolve({
        imageData: ctx.getImageData(0, 0, size, size),
        previewUrl: canvas.toDataURL('image/png'),
      })
    }
    img.onerror = reject
    img.src = src
  })
}

/**
 * 将像素数据导出为 Blob
 * @param {string[][]} pixelGrid
 * @param {number} pixelScale - 每个像素放大倍数
 * @param {string} format - 'png' | 'jpeg' | 'webp'
 * @param {boolean} transparent - 是否透明背景
 * @returns {Promise<Blob>}
 */
export async function exportPixelArt(pixelGrid, pixelScale = 10, format = 'png', transparent = false) {
  const size = pixelGrid.length * pixelScale
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (!transparent) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, size, size)
  }

  for (let row = 0; row < pixelGrid.length; row++) {
    for (let col = 0; col < pixelGrid[row].length; col++) {
      const color = pixelGrid[row][col]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(col * pixelScale, row * pixelScale, pixelScale, pixelScale)
    }
  }

  const isLossy = format === 'jpeg'
  const mimeType = isLossy ? 'image/jpeg' : `image/${format}`
  const quality = isLossy ? 0.92 : undefined
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality)
  })
}

/**
 * Base64 字符串转 Blob
 */
export function base64ToBlob(base64, mimeType = 'image/png') {
  const byteStr = atob(base64.split(',')[1] || base64)
  const bytes = new Uint8Array(byteStr.length)
  for (let i = 0; i < byteStr.length; i++) {
    bytes[i] = byteStr.charCodeAt(i)
  }
  return new Blob([bytes], { type: mimeType })
}

/**
 * Blob 转 base64
 */
export function blobToBase64(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(blob)
  })
}
