/**
 * 像素编辑器组合函数
 * 负责填充、取色、选区等高级编辑操作
 */
import { useCanvasStore } from '@/stores/canvasStore'
import { useToolStore } from '@/stores/toolStore'
import { useSettingsStore } from '@/stores/settingsStore'

function hexToRgb(hex) {
  hex = hex.replace('#', '')
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  }
}

function colorDistance(a, b) {
  const dr = a.r - b.r
  const dg = a.g - b.g
  const db = a.b - b.b
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

const MAX_RGB_DISTANCE = Math.sqrt(255 * 255 * 3)

export function usePixelEditor() {
  const canvasStore = useCanvasStore()
  const toolStore = useToolStore()
  const settingsStore = useSettingsStore()

  function floodFill(startX, startY, fillColor) {
    const grid = canvasStore.pixelData
    const size = canvasStore.canvasSize
    if (startX < 0 || startX >= size || startY < 0 || startY >= size) return
    const targetColor = grid[startY][startX]
    if (targetColor === fillColor) return

    const visited = new Set()
    const queue = [[startX, startY]]
    while (queue.length > 0) {
      const [x, y] = queue.shift()
      const key = `${x},${y}`
      if (visited.has(key)) continue
      visited.add(key)
      if (x < 0 || x >= size || y < 0 || y >= size) continue
      if (grid[y][x] !== targetColor) continue
      canvasStore.setPixel(x, y, fillColor)
      queue.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1])
    }
  }

  function pickColor(x, y) {
    const grid = canvasStore.pixelData
    if (x >= 0 && x < canvasStore.canvasSize && y >= 0 && y < canvasStore.canvasSize) {
      const color = grid[y]?.[x]
      if (color) toolStore.setForegroundColor(color)
    }
  }

  function applyAIGeneratedGrid(grid) {
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        canvasStore.setPixel(col, row, grid[row][col])
      }
    }
  }

  function floodErase(startX, startY) {
    const grid = canvasStore.pixelData
    const size = canvasStore.canvasSize
    if (startX < 0 || startX >= size || startY < 0 || startY >= size) return
    const targetColor = grid[startY][startX]
    if (targetColor === null) return

    const tolerance = settingsStore.magicEraserTolerance
    const threshold = (tolerance / 100) * MAX_RGB_DISTANCE
    const targetRgb = hexToRgb(targetColor)

    const visited = new Set()
    const queue = [[startX, startY]]
    while (queue.length > 0) {
      const [x, y] = queue.shift()
      const key = `${x},${y}`
      if (visited.has(key)) continue
      visited.add(key)
      if (x < 0 || x >= size || y < 0 || y >= size) continue
      const cell = grid[y][x]
      if (cell === null) continue
      if (tolerance > 0) {
        const cellRgb = hexToRgb(cell)
        if (colorDistance(targetRgb, cellRgb) > threshold) continue
      } else {
        if (cell !== targetColor) continue
      }
      canvasStore.setPixel(x, y, null)
      queue.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1])
    }
  }

  return {
    floodFill,
    pickColor,
    applyAIGeneratedGrid,
    floodErase
  }
}
