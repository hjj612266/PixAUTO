import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import { useCanvasStore } from './canvasStore'
import { useAiStore } from './aiStore'

const STORAGE_KEY = 'pixauto-settings'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {}
}

function mergeEnv(obj, prefix, keys) {
  const out = { ...obj }
  for (const k of keys) {
    const envKey = `VITE_${prefix}_${k.toUpperCase()}`
    if (!out[k] && import.meta.env[envKey]) out[k] = import.meta.env[envKey]
  }
  return out
}

export const useSettingsStore = defineStore('settings', () => {
  const saved = load()

  const showSettings = ref(false)
  const showAIDialog = ref(false)

  const apiKeys = reactive(mergeEnv(saved.apiKeys || {}, 'SEEDREAM', ['seedream', 'openai', 'qwen']))
  const apiModels = reactive(mergeEnv(saved.apiModels || {}, 'SEEDREAM', ['seedream', 'openai', 'qwen']))
  const apiBaseUrls = reactive(mergeEnv(saved.apiBaseUrls || {}, 'SEEDREAM', ['seedream', 'openai', 'qwen']))

  const magicEraserTolerance = ref(saved.magicEraserTolerance ?? 0)

  function open() { showSettings.value = true }
  function close() { showSettings.value = false }
  function toggle() { showSettings.value = !showSettings.value }

  function openAI() { showAIDialog.value = true }
  function closeAI() { showAIDialog.value = false }

  function applyAll() {
    const cs = useCanvasStore()
    const as = useAiStore()
    if (saved.canvasSize) cs.setCanvasSize(saved.canvasSize)
    if (saved.showGrid !== undefined) cs.showGrid = saved.showGrid
    if (saved.gridColor) cs.setGridColor(saved.gridColor)
    if (saved.bgColor) cs.setBgColor(saved.bgColor)
    if (saved.aiProvider) as.setProvider(saved.aiProvider)
    if (saved.magicEraserTolerance !== undefined) magicEraserTolerance.value = saved.magicEraserTolerance
  }

  function saveAll() {
    const cs = useCanvasStore()
    const as = useAiStore()
    const data = {
      canvasSize: cs.canvasSize,
      showGrid: cs.showGrid,
      gridColor: cs.gridColor,
      bgColor: cs.bgColor,
      aiProvider: as.currentProvider,
      apiKeys: { ...apiKeys },
      apiModels: { ...apiModels },
      apiBaseUrls: { ...apiBaseUrls },
      magicEraserTolerance: magicEraserTolerance.value,
    }
    save(data)
  }

  applyAll()

  return {
    showSettings,
    showAIDialog,
    apiKeys,
    apiModels,
    apiBaseUrls,
    magicEraserTolerance,
    open,
    close,
    toggle,
    openAI,
    closeAI,
    saveAll,
  }
})
