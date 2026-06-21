<template>
  <div class="panel">
    <h3 class="panel-title">{{ localeStore.t('export.title') }}</h3>
    <div class="space-y-2.5">
      <div>
        <label class="panel-label">{{ localeStore.t('export.format') }}</label>
        <select v-model="exportFormat" class="select w-full">
          <option v-for="opt in formatOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div>
        <label class="panel-label">{{ localeStore.t('export.scale') }}</label>
        <input
          type="range"
          min="1"
          max="50"
          step="1"
          v-model.number="exportScale"
          class="slider"
        />
        <span class="slider-value">{{ exportScale }}×</span>
      </div>

      <label class="flex items-center gap-2 text-xs text-gray-400 select-none cursor-pointer">
        <button role="switch" :aria-checked="canvasStore.transparentBg" class="toggle" :class="{ 'opacity-40 cursor-not-allowed': exportFormat !== 'png' }" :disabled="exportFormat !== 'png'" @click="canvasStore.transparentBg = !canvasStore.transparentBg">
          <span class="toggle-indicator" />
        </button>
        {{ localeStore.t('export.transparent') }}
        <span v-if="exportFormat !== 'png'" class="text-gray-600">({{ localeStore.t('export.pngOnly') }})</span>
      </label>

      <div
        v-if="showSizeWarning"
        class="text-[11px] text-yellow-600 bg-yellow-900/10 rounded px-2 py-1"
      >
        {{ localeStore.t('export.outputSize') }} {{ outputSize }}×{{ outputSize }}px
      </div>

      <button class="btn-primary w-full" @click="doExport">
        {{ localeStore.t('export.export') }} {{ exportFormat.toUpperCase() }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvasStore'
import { useExport } from '@/composables/useExport'
import { useLocaleStore } from '@/stores/localeStore'

const canvasStore = useCanvasStore()
const localeStore = useLocaleStore()
const { exportFormat, exportScale, formatOptions, doExport } = useExport()

const outputSize = computed(() => canvasStore.canvasSize * exportScale.value)
const showSizeWarning = computed(() => outputSize.value > 4096)
</script>
