<template>
  <div class="relative inline-block">
    <canvas
      ref="canvasRef"
      :style="canvasStyle"
      class="border border-gray-800 rounded pixel-grid"
      :class="cursorClass"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
      @contextmenu.prevent
    />
    <div class="fixed bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-950/70 backdrop-blur-sm border border-gray-700/50 select-none">
      <button class="w-6 h-6 flex items-center justify-center text-xs text-gray-400 hover:text-gray-200 rounded-full hover:bg-gray-700/60 transition-colors" :title="localeStore.t('zoom.out')" @click="zoomOut">−</button>
      <span class="text-[11px] text-gray-400 tabular-nums min-w-[3em] text-center">{{ zoomPercent }}%</span>
      <button class="w-6 h-6 flex items-center justify-center text-xs text-gray-400 hover:text-gray-200 rounded-full hover:bg-gray-700/60 transition-colors" :title="localeStore.t('zoom.in')" @click="zoomIn">+</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useCanvasStore } from '@/stores/canvasStore'
import { useToolStore } from '@/stores/toolStore'
import { useCanvas } from '@/composables/useCanvas'
import { useLocaleStore } from '@/stores/localeStore'

const PIXEL_SCALE = 16

const canvasStore = useCanvasStore()
const toolStore = useToolStore()
const localeStore = useLocaleStore()
const canvasRef = ref(null)
const {
  handleMouseDown,
  handleMouseMove,
  handleMouseUp,
  handleMouseLeave,
  renderPixelGrid,
  pushSnapshot
} = useCanvas(canvasRef)

const cursorClass = computed(() => {
  const map = { pen: 'cursor-crosshair', eraser: 'cursor-crosshair', fill: 'cursor-cell', eyedropper: 'cursor-pointer' }
  return map[toolStore.activeTool] || 'cursor-crosshair'
})

const canvasStyle = computed(() => ({
  width: `${canvasStore.canvasSize * PIXEL_SCALE * canvasStore.zoom}px`,
  height: `${canvasStore.canvasSize * PIXEL_SCALE * canvasStore.zoom}px`
}))

const zoomPercent = computed(() => Math.round(canvasStore.zoom * 100))

function zoomIn() { canvasStore.setZoom(canvasStore.zoom * 1.25) }
function zoomOut() { canvasStore.setZoom(canvasStore.zoom / 1.25) }

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  canvas.width = canvasStore.canvasSize * PIXEL_SCALE
  canvas.height = canvasStore.canvasSize * PIXEL_SCALE
}

function onMouseDown(e) { handleMouseDown(e) }
function onMouseMove(e) { handleMouseMove(e) }
function onMouseUp() { handleMouseUp() }
function onMouseLeave() { handleMouseLeave() }

watch(() => canvasStore.canvasSize, () => {
  resizeCanvas()
  pushSnapshot()
})
watch(() => canvasStore.renderVersion, renderPixelGrid)
watch(() => canvasStore.showGrid, renderPixelGrid)

onMounted(() => {
  canvasStore.initPixelData()
  resizeCanvas()
  pushSnapshot()
  canvasStore.onAfterClear(pushSnapshot)
})
</script>
