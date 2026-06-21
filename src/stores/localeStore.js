import { defineStore } from 'pinia'
import { ref } from 'vue'
import zh from '@/locales/zh'
import en from '@/locales/en'

const messages = { zh, en }
const STORAGE_KEY = 'pixauto-locale'

function loadLocale() {
  try { return localStorage.getItem(STORAGE_KEY) || 'zh' } catch { return 'zh' }
}

function saveLocale(locale) {
  try { localStorage.setItem(STORAGE_KEY, locale) } catch {}
}

export const useLocaleStore = defineStore('locale', () => {
  const locale = ref(loadLocale())

  function t(key, fallback) {
    return messages[locale.value]?.[key] || fallback || key
  }

  function setLocale(l) {
    locale.value = l
    saveLocale(l)
  }

  return { locale, t, setLocale }
})
