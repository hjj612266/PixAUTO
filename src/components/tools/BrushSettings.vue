<template>
  <div class="panel">
    <h3 class="panel-title">{{ localeStore.t('brush.title') }}</h3>
    <div class="space-y-2.5">
      <div>
        <label class="panel-label">{{ localeStore.t('brush.size') }}</label>
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          :value="toolStore.brushSize"
          class="slider"
          @input="toolStore.setBrushSize(Number($event.target.value))"
        />
        <span class="slider-value">{{ toolStore.brushSize }}px</span>
      </div>
      <div>
        <label class="panel-label">{{ localeStore.t('brush.zoom') }}</label>
        <input
          type="range"
          min="0.25"
          max="32"
          step="0.25"
          :value="canvasStore.zoom"
          class="slider"
          @input="canvasStore.setZoom(Number($event.target.value))"
        />
        <span class="slider-value">{{ canvasStore.zoom }}x</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useCanvasStore } from '@/stores/canvasStore'
import { useToolStore } from '@/stores/toolStore'
import { useLocaleStore } from '@/stores/localeStore'

const canvasStore = useCanvasStore()
const toolStore = useToolStore()
const localeStore = useLocaleStore()
</script>
