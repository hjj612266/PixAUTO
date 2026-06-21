<template>
  <header class="flex items-center justify-between px-4 py-2.5 border-b border-gray-800 bg-gray-950">
    <div class="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" class="w-6 h-6 shrink-0" aria-label="PixAUTO logo">
        <rect width="32" height="32" fill="#1e1e2e" rx="4"/>
        <rect x="3" y="3" width="26" height="26" fill="#2a2a3e" rx="3"/>
        <rect x="5" y="5" width="5" height="5" fill="#5b7dce"/>
        <rect x="12" y="5" width="5" height="5" fill="#d4a65a"/>
        <rect x="19" y="5" width="5" height="5" fill="#6bbf8a"/>
        <rect x="5" y="12" width="5" height="5" fill="#8b7bbf"/>
        <rect x="12" y="12" width="5" height="5" fill="#d47a9e"/>
        <rect x="19" y="12" width="5" height="5" fill="#d4945a"/>
        <rect x="5" y="19" width="5" height="5" fill="#c96a6a"/>
        <rect x="12" y="19" width="5" height="5" fill="#5abfb5"/>
        <rect x="19" y="19" width="5" height="5" fill="#d4b84a"/>
        <path d="M26 27l-4-4" stroke="#8b8ba0" stroke-width="1.2" stroke-linecap="round"/>
        <rect x="21" y="22" width="2" height="6" fill="#8b8ba0" rx="0.5" transform="rotate(45 22 25)"/>
      </svg>
      <h1 class="text-base font-semibold text-gray-200 tracking-tight">PixAUTO</h1>
      <span class="text-xs text-gray-500 hidden sm:inline border-l border-gray-800 pl-2.5">{{ localeStore.t('app.subtitle') }}</span>
      <span class="text-[10px] text-gray-600 border-l border-gray-800 pl-2.5">v{{ version }}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span v-if="licenseStore.status === 'authorized'" class="hidden sm:inline-flex items-center gap-1 text-[10px] text-green-500 bg-green-500/10 border border-green-500/20 rounded-full px-2.5 py-0.5">
        <svg class="w-2.5 h-2.5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        {{ localeStore.t('license.authorized') }}
      </span>
      <span v-else-if="licenseStore.status === 'unauthorized'" class="hidden sm:inline-flex items-center gap-1 text-[10px] text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-full px-2.5 py-0.5">
        <svg class="w-2.5 h-2.5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/></svg>
        {{ localeStore.t('license.unauthorized') }}
      </span>
      <ExportButton @export="doExport" />
      <button class="btn-primary text-xs" :title="localeStore.t('settings.language')" @click="toggleLang">
        {{ localeStore.locale === 'zh' ? 'EN' : '中' }}
      </button>
      <button class="btn-primary text-xs" :title="localeStore.t('settings.title')" @click="settingsStore.open()">
        ⚙
      </button>
    </div>
  </header>
</template>

<script setup>
import { version } from '/package.json'
import ExportButton from '../export/ExportButton.vue'
import { useExport } from '@/composables/useExport'
import { useSettingsStore } from '@/stores/settingsStore'
import { useLocaleStore } from '@/stores/localeStore'
import { useLicenseStore } from '@/stores/licenseStore'

const { doExport } = useExport()
const settingsStore = useSettingsStore()
const localeStore = useLocaleStore()
const licenseStore = useLicenseStore()

function toggleLang() { localeStore.setLocale(localeStore.locale === 'zh' ? 'en' : 'zh') }
</script>
