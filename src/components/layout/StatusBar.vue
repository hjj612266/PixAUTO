<template>
  <div
    class="flex items-center gap-2 px-3 py-1 text-xs border-t border-gray-800 bg-gray-950"
    :class="statusClass"
  >
    <span class="shrink-0 w-2 h-2 rounded-full" :class="dotClass"></span>
    <span class="text-gray-400 truncate">{{ statusStore.message }}</span>
    <span v-if="statusStore.type === 'error'" class="ml-auto text-gray-600 cursor-pointer hover:text-gray-400" @click="statusStore.setReady()">✕</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStatusStore } from '@/stores/statusStore'

const statusStore = useStatusStore()

const dotClass = computed(() => ({
  'bg-green-500': statusStore.type === 'idle',
  'bg-yellow-400 animate-pulse': statusStore.type === 'processing',
  'bg-red-500': statusStore.type === 'error',
}))

const statusClass = computed(() => ({
  'border-red-900/40': statusStore.type === 'error',
}))
</script>
