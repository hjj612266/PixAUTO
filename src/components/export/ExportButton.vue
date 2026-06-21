<template>
  <button class="btn-primary text-xs" @click="$emit('export')">
    {{ localeStore.t('export.export') }}
  </button>
</template>

<script setup>
import { useLocaleStore } from '@/stores/localeStore'
defineEmits(['export'])
const localeStore = useLocaleStore()
</script>
