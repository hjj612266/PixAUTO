/**
 * 像素处理工具
 * 负责图片降采样、像素数据转换等核心算法
 */

/**
 * 将图片降采样到目标像素尺寸
 * @param {ImageData} sourceData - 源图片数据
 * @param {number} targetSize - 目标每边的像素数
 * @returns {string[][]} 二维颜色数组
 */
export function downscaleToPixel(sourceData, targetSize) {
  const { width, height, data } = sourceData
  const cellW = width / targetSize
  const cellH = height / targetSize
  const grid = []

  for (let row = 0; row < targetSize; row++) {
    const rowColors = []
    for (let col = 0; col < targetSize; col++) {
      const colors = []
      const startX = Math.floor(col * cellW)
      const endX = Math.floor((col + 1) * cellW)
      const startY = Math.floor(row * cellH)
      const endY = Math.floor((row + 1) * cellH)

      for (let y = startY; y < endY; y++) {
        for (let x = startX; x < endX; x++) {
          const idx = (y * width + x) * 4
          colors.push({
            r: data[idx],
            g: data[idx + 1],
            b: data[idx + 2],
            a: data[idx + 3]
          })
        }
      }

      rowColors.push(averageColor(colors))
    }
    grid.push(rowColors)
  }

  return grid
}

/**
 * 将像素网格渲染为 ImageData
 * @param {string[][]} grid - 颜色十六进制二维数组
 * @param {number} scale - 每个像素的缩放倍数
 * @param {boolean} transparent - 是否透明背景
 * @returns {ImageData}
 */
export function renderPixelGrid(grid, scale = 1, transparent = false) {
  const size = grid.length
  const canvasSize = size * scale
  const imageData = new ImageData(canvasSize, canvasSize)
  const data = imageData.data

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const color = grid[row]?.[col]
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const px = (row * scale + dy) * canvasSize + (col * scale + dx)
          const idx = px * 4
          if (color) {
            const { r, g, b, a } = hexToRgba(color)
            data[idx] = r
            data[idx + 1] = g
            data[idx + 2] = b
            data[idx + 3] = transparent ? a : 255
          } else {
            data[idx + 3] = transparent ? 0 : 255
          }
        }
      }
    }
  }

  return imageData
}

function averageColor(colors) {
  if (colors.length === 0) return '#00000000'
  let r = 0, g = 0, b = 0, a = 0
  for (const c of colors) {
    r += c.r
    g += c.g
    b += c.b
    a += c.a
  }
  const n = colors.length
  return rgbaToHex(
    Math.round(r / n),
    Math.round(g / n),
    Math.round(b / n),
    Math.round(a / n)
  )
}

function rgbaToHex(r, g, b, a) {
  const toHex = (v) => v.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}${a < 255 ? toHex(a) : ''}`
}

function hexToRgba(hex) {
  hex = hex.replace('#', '')
  if (hex.length === 6) hex += 'ff'
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const a = parseInt(hex.slice(6, 8), 16)
  return { r, g, b, a }
}

/**
 * 将 ImageData 转为像素网格
 */
export function imageDataToGrid(imageData) {
  const { width, height, data } = imageData
  const size = Math.min(width, height)
  const grid = []
  for (let row = 0; row < size; row++) {
    const rowColors = []
    for (let col = 0; col < size; col++) {
      const idx = (row * width + col) * 4
      const hex = rgbaToHex(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])
      rowColors.push(hex === '#00000000' ? null : hex)
    }
    grid.push(rowColors)
  }
  return grid
}
