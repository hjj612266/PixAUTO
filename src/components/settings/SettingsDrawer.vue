<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="settingsStore.showSettings" class="fixed inset-0 z-50 flex justify-end">
        <div class="absolute inset-0 bg-black/40" @click="close" />
        <div class="relative w-80 bg-gray-950 border-l border-gray-800 h-full overflow-y-auto p-4 space-y-4 shadow-2xl">
          <div class="flex items-center justify-between">
            <h2 class="text-xs font-semibold text-gray-300 tracking-wide uppercase">{{ localeStore.t('settings.title') }}</h2>
            <button class="text-gray-500 hover:text-gray-300 text-lg leading-none" @click="close">✕</button>
          </div>

          <!-- 语言 -->
          <div>
            <label class="panel-label">{{ localeStore.t('settings.language') }}</label>
            <div class="flex gap-1">
              <button :class="['flex-1 text-xs py-1.5 rounded transition-colors', localeStore.locale === 'zh' ? 'bg-gray-700 text-gray-200' : 'bg-gray-800/60 text-gray-500 hover:text-gray-400']" @click="localeStore.setLocale('zh')">中文</button>
              <button :class="['flex-1 text-xs py-1.5 rounded transition-colors', localeStore.locale === 'en' ? 'bg-gray-700 text-gray-200' : 'bg-gray-800/60 text-gray-500 hover:text-gray-400']" @click="localeStore.setLocale('en')">English</button>
            </div>
          </div>

          <!-- 画布尺寸 -->
          <div>
            <label class="panel-label">{{ localeStore.t('settings.canvasSize') }}</label>
            <div class="grid grid-cols-3 gap-1">
              <button v-for="size in canvasStore.sizePresets" :key="size"
                :class="['text-xs py-1.5 rounded transition-colors',
                  canvasStore.canvasSize === size
                    ? 'bg-gray-700 text-gray-200' : 'bg-gray-800/60 text-gray-500 hover:text-gray-400 hover:bg-gray-800']"
                @click="changeSize(size)">
                {{ size }}×{{ size }}
              </button>
            </div>
          </div>

          <!-- 网格 -->
          <div>
            <label class="panel-label">{{ localeStore.t('settings.grid') }}</label>
            <div class="space-y-2">
              <label class="flex items-center gap-2 text-xs text-gray-400 select-none cursor-pointer">
                <button role="switch" :aria-checked="canvasStore.showGrid" class="toggle" @click="toggleGrid">
                  <span class="toggle-indicator" />
                </button>
                {{ localeStore.t('settings.showGrid') }}
              </label>
              <div class="flex items-center gap-2">
                <label class="text-xs text-gray-500 w-12 shrink-0">{{ localeStore.t('settings.gridColor') }}</label>
                <input type="color" :value="gridColorHex" @input="changeGridColor($event)" class="w-7 h-7 p-0 border border-gray-700 rounded cursor-pointer bg-transparent" />
                <input v-if="!useHex" type="range" min="0" max="100" :value="gridAlpha" class="slider flex-1" @input="changeGridAlpha" />
                <span v-if="!useHex" class="slider-value w-8 text-right">{{ gridAlpha }}%</span>
              </div>
            </div>
          </div>

          <!-- 画布背景 -->
          <div>
            <label class="panel-label">{{ localeStore.t('settings.bg') }}</label>
            <div class="flex items-center gap-2">
              <input type="color" :value="canvasStore.bgColor" @input="changeBgColor($event)" class="w-7 h-7 p-0 border border-gray-700 rounded cursor-pointer bg-transparent" />
              <span class="text-xs text-gray-500 font-mono">{{ canvasStore.bgColor }}</span>
            </div>
          </div>

          <!-- 魔法擦容差 -->
          <div>
            <label class="panel-label">{{ localeStore.t('settings.magicEraserTolerance') }} {{ settingsStore.magicEraserTolerance }}%</label>
            <input type="range" min="0" max="100" :value="settingsStore.magicEraserTolerance" class="slider" @input="onToleranceInput" />
            <div class="flex justify-between text-[10px] text-gray-600 mt-0.5">
              <span>{{ localeStore.t('settings.toleranceExact') }}</span>
              <span>{{ localeStore.t('settings.toleranceLoose') }}</span>
            </div>
          </div>

          <!-- AI Provider -->
          <div>
            <label class="panel-label">{{ localeStore.t('settings.aiModel') }}</label>
            <select class="select w-full" :value="aiStore.currentProvider" @change="changeProvider">
              <option v-for="p in aiStore.providerList" :key="p.id" :value="p.id">{{ p.label }}</option>
            </select>
          </div>

          <!-- API 密钥 -->
          <div>
            <label class="panel-label">{{ localeStore.t('settings.apiKey') }}</label>
            <div class="space-y-2">
              <div v-for="p in aiStore.providerList" :key="p.id">
                <button
                  class="flex items-center justify-between w-full text-xs text-gray-400 hover:text-gray-300 py-1.5 px-2 rounded hover:bg-gray-800/60 transition-colors"
                  @click="toggleOpen(p.id)"
                >
                  <span>{{ p.label }}</span>
                  <span class="text-gray-600 text-[10px]">{{ openSections[p.id] ? '▲' : '▼' }}</span>
                </button>
                <div v-if="openSections[p.id]" class="space-y-1.5 mt-1.5 px-2">
                  <div>
                    <label class="text-[10px] text-gray-600 block">API Key</label>
                    <div class="relative">
                      <input
                        :type="visibleKeys[p.id] ? 'text' : 'password'"
                        :value="settingsStore.apiKeys[p.id] || ''"
                        @input="settingsStore.apiKeys[p.id] = $event.target.value"
                        class="input w-full text-xs pr-7"
                        :placeholder="localeStore.t('ai.apiKeyShortPlaceholder')"
                      />
                      <button class="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 text-[10px]"
                        @click="toggleKeyVisible(p.id)">
                        {{ visibleKeys[p.id] ? localeStore.t('ai.hide') : localeStore.t('ai.show') }}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label class="text-[10px] text-gray-600 block">{{ localeStore.t('ai.model') }}</label>
                    <input
                      :value="settingsStore.apiModels[p.id] || ''"
                      @input="settingsStore.apiModels[p.id] = $event.target.value"
                      class="input w-full text-xs"
                      :placeholder="localeStore.t('ai.auto')"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button class="btn-primary w-full" @click="saveSettings">{{ localeStore.t('settings.save') }}</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { useCanvasStore } from '@/stores/canvasStore'
import { useAiStore } from '@/stores/aiStore'
import { useLocaleStore } from '@/stores/localeStore'

const settingsStore = useSettingsStore()
const canvasStore = useCanvasStore()
const aiStore = useAiStore()
const localeStore = useLocaleStore()

const openSections = reactive({})
const visibleKeys = reactive({})

function toggleOpen(id) { openSections[id] = !openSections[id] }
function toggleKeyVisible(id) { visibleKeys[id] = !visibleKeys[id] }

function close() { settingsStore.close() }

function changeSize(size) { canvasStore.setCanvasSize(size) }
function toggleGrid() { canvasStore.showGrid = !canvasStore.showGrid }

function changeGridColor(e) {
  const hex = e.target.value
  canvasStore.setGridColor(hex2rgba(hex, gridAlpha.value / 100))
}

function changeGridAlpha(e) {
  const a = Number(e.target.value) / 100
  canvasStore.setGridColor(hex2rgba(gridColorHex.value, a))
}

function changeBgColor(e) { canvasStore.setBgColor(e.target.value) }

function changeProvider(e) { aiStore.setProvider(e.target.value) }

function onToleranceInput(e) { settingsStore.magicEraserTolerance = Number(e.target.value) }

function saveSettings() {
  settingsStore.saveAll()
  close()
}

const useHex = computed(() => !canvasStore.gridColor.startsWith('rgba'))

const gridColorHex = computed(() => {
  const c = canvasStore.gridColor
  if (c.startsWith('#')) return c
  const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (m) return rgb2hex(+m[1], +m[2], +m[3])
  return '#ffffff'
})

const gridAlpha = computed(() => {
  const c = canvasStore.gridColor
  const m = c.match(/rgba?\(.+?,\s*([\d.]+)\)/)
  if (m) return Math.round(+m[1] * 100)
  return 12
})

function hex2rgba(hex, a) {
  hex = hex.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function rgb2hex(r, g, b) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}
</script>

<style scoped>
.drawer-enter-active, .drawer-leave-active { transition: opacity 0.2s ease; }
.drawer-enter-active > div:last-child, .drawer-leave-active > div:last-child { transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1); }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-from > div:last-child { transform: translateX(100%); }
.drawer-leave-to > div:last-child { transform: translateX(100%); }
</style>
