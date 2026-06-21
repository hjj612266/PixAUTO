<template>
  <div class="flex items-center gap-1.5">
    <label class="text-xs text-gray-500">{{ localeStore.t('canvas.size') }}</label>
    <select
      class="select text-xs py-1 px-2"
      :value="canvasStore.canvasSize"
      @change="canvasStore.setCanvasSize(Number($event.target.value))"
    >
      <option
        v-for="size in canvasStore.sizePresets"
        :key="size"
        :value="size"
      >
        {{ size }}×{{ size }}
      </option>
    </select>
  </div>
</template>

<script setup>
import { useCanvasStore } from '@/stores/canvasStore'
import { useLocaleStore } from '@/stores/localeStore'
const canvasStore = useCanvasStore()
const localeStore = useLocaleStore()
</script>
