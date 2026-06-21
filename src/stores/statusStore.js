import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useLocaleStore } from './localeStore'

export const useStatusStore = defineStore('status', () => {
  const message = ref('')
  const type = ref('idle')

  message.value = useLocaleStore().t('status.ready')

  function set(msg, t = 'idle') {
    message.value = msg
    type.value = t
  }

  function setProcessing(msg) {
    set(msg, 'processing')
  }

  function setError(msg) {
    set(msg, 'error')
  }

  function setReady(msg) {
    set(msg || useLocaleStore().t('status.ready'), 'idle')
  }

  return { message, type, set, setProcessing, setError, setReady }
})
