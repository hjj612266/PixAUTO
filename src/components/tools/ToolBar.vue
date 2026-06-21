<template>
  <div class="panel">
    <h3 class="panel-title">{{ localeStore.t('toolbar.title') }}</h3>
    <div class="grid grid-cols-2 gap-1.5">
      <button
        v-for="tool in toolStore.tools"
        :key="tool.id"
        :class="[
          'flex flex-col items-center gap-0.5 py-2 rounded-lg text-xs transition-all relative',
          toolStore.activeTool === tool.id
            ? 'bg-gray-700 text-gray-200 shadow-[0_0_8px_rgba(59,130,246,0.15)]'
            : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800/80'
        ]"
        @click="toolStore.setActiveTool(tool.id)"
      >
        <span class="text-base leading-none mb-0.5">{{ tool.icon }}</span>
        <span>{{ localeStore.t('tool.' + tool.id) }}</span>
        <span class="absolute top-1 right-1.5 text-[9px] text-gray-600">{{ tool.shortcut }}</span>
      </button>
    </div>
    <div class="flex gap-1.5 mt-2.5">
      <button class="btn-secondary flex-1 text-xs" @click="canvasStore.clearAll()">{{ localeStore.t('toolbar.clear') }}</button>
      <button class="btn-secondary flex-1 text-xs" @click="undo">{{ localeStore.t('toolbar.undo') }}</button>
      <button class="btn-secondary flex-1 text-xs" @click="redo">{{ localeStore.t('toolbar.redo') }}</button>
    </div>
  </div>
</template>

<script setup>
import { useToolStore } from '@/stores/toolStore'
import { useCanvasStore } from '@/stores/canvasStore'
import { useLocaleStore } from '@/stores/localeStore'

const toolStore = useToolStore()
const canvasStore = useCanvasStore()
const localeStore = useLocaleStore()

function undo() { toolStore.undo() }
function redo() { toolStore.redo() }
</script>
