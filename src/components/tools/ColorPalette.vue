<template>
  <div class="panel">
    <h3 class="panel-title">{{ localeStore.t('palette.title') }}</h3>
    <div class="flex items-center gap-2 mb-2.5">
      <div
        class="w-7 h-7 rounded border border-gray-600 cursor-pointer shrink-0"
        :style="{ backgroundColor: toolStore.foregroundColor }"
        :title="localeStore.t('palette.foreground')"
        @click="colorInput?.click()"
      />
      <div
        class="w-7 h-7 rounded border border-gray-600 cursor-pointer shrink-0"
        :style="{ backgroundColor: toolStore.backgroundColor }"
        :title="localeStore.t('palette.background')"
        @click="pickBackground()"
      />
      <input
        ref="colorInput"
        type="color"
        :value="toolStore.foregroundColor"
        class="sr-only"
        @input="toolStore.setForegroundColor($event.target.value)"
      />
      <button
        class="ml-auto text-xs text-gray-600 hover:text-gray-400 transition-colors"
        :title="localeStore.t('palette.swap')"
        @click="swapColors"
      >
        ⇄
      </button>
    </div>
    <div class="grid grid-cols-8 gap-1">
      <button
        v-for="color in presetColors"
        :key="color"
        class="swatch"
        :style="{ backgroundColor: color }"
        :class="{ 'swatch-active': color === toolStore.foregroundColor }"
        @click="toolStore.setForegroundColor(color)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToolStore } from '@/stores/toolStore'
import { useLocaleStore } from '@/stores/localeStore'

const toolStore = useToolStore()
const localeStore = useLocaleStore()
const colorInput = ref(null)

const presetColors = [
  '#000000', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#14b8a6', '#3b82f6', '#a855f7', '#ec4899', '#78716c', '#94a3b8',
  '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0d9488', '#2563eb',
  '#9333ea', '#db2777', '#44403c', '#64748b', '#fca5a5', '#fdba74',
  '#fde68a', '#86efac', '#5eead4', '#93c5fd', '#c4b5fd', '#f9a8d4',
]

function pickBackground() {
  const input = document.createElement('input')
  input.type = 'color'
  input.value = toolStore.backgroundColor
  input.addEventListener('input', () => toolStore.setBackgroundColor(input.value))
  input.click()
}

function swapColors() {
  const fg = toolStore.foregroundColor
  toolStore.setForegroundColor(toolStore.backgroundColor)
  toolStore.setBackgroundColor(fg)
}
</script>
