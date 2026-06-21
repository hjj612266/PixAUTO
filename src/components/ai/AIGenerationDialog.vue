<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="settingsStore.showAIDialog" class="fixed inset-0 z-50 flex items-center justify-center">
        <div class="absolute inset-0 bg-black/50" @click="settingsStore.closeAI()" />
        <div class="relative w-[520px] max-h-[90vh] bg-gray-950 border border-gray-800 rounded-xl shadow-2xl overflow-y-auto p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xs font-semibold text-gray-300 tracking-wide uppercase">{{ localeStore.t('ai.dialogTitle') }}</h2>
            <button class="text-gray-500 hover:text-gray-300 text-lg leading-none" @click="settingsStore.closeAI()">✕</button>
          </div>

          <!-- Provider + API Key -->
          <div class="flex gap-3">
            <div class="flex-1">
              <label class="panel-label">{{ localeStore.t('ai.model') }}</label>
              <select class="select w-full" :value="aiStore.currentProvider" @change="changeProvider">
                <option v-for="p in aiStore.providerList" :key="p.id" :value="p.id">{{ p.label }}</option>
              </select>
            </div>
            <div class="flex-1">
              <label class="panel-label">{{ localeStore.t('ai.apiKey') }}</label>
              <div class="relative">
                <input
                  :type="showKey ? 'text' : 'password'"
                  :value="currentApiKey"
                  @input="setApiKey($event.target.value)"
                  class="input w-full pr-7"
                  :placeholder="localeStore.t('ai.apiKeyPlaceholder')"
                />
                <button
                  class="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400 text-xs"
                  @click="showKey = !showKey"
                >{{ showKey ? '🙈' : '👁' }}</button>
              </div>
            </div>
          </div>

          <!-- Mode toggle -->
          <div class="flex gap-1">
            <button
              :class="['flex-1 text-xs py-1.5 rounded-lg transition-all',
                aiStore.generationMode === 'text2img' ? 'bg-gray-700 text-gray-200' : 'text-gray-500 hover:text-gray-400']"
              @click="aiStore.setGenerationMode('text2img')"
            >{{ localeStore.t('ai.textMode') }}</button>
            <button
              :class="['flex-1 text-xs py-1.5 rounded-lg transition-all',
                aiStore.generationMode === 'img2img' ? 'bg-gray-700 text-gray-200' : 'text-gray-500 hover:text-gray-400']"
              @click="aiStore.setGenerationMode('img2img')"
            >{{ localeStore.t('ai.imageMode') }}</button>
          </div>

          <!-- Text mode -->
          <div v-if="aiStore.generationMode === 'text2img'" class="space-y-3">
            <textarea
              v-model="aiStore.prompt"
              :placeholder="localeStore.t('ai.promptPlaceholder')"
              class="input w-full h-24 resize-none"
            />
            <button
              class="btn-primary w-full"
              :disabled="aiStore.isGenerating || !aiStore.prompt.trim() || !hasValidKey"
              @click="generate"
            >
              <span v-if="aiStore.isGenerating" class="inline-flex items-center gap-1.5"><span class="spinner"></span>{{ localeStore.t('ai.generating') }}</span>
              <span v-else>{{ localeStore.t('ai.generate') }}</span>
            </button>
          </div>

          <!-- Image mode -->
          <div v-else class="space-y-3">
            <div
              class="border border-dashed border-gray-700 rounded-lg py-8 text-center cursor-pointer hover:border-gray-600 transition-colors"
              @click="triggerUpload"
            >
              <p class="text-xs text-gray-500">{{ localeStore.t('ai.uploadPrompt') }}</p>
              <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileSelected" />
            </div>
            <div v-if="aiStore.sourceImage" class="flex items-center gap-2 text-xs text-gray-500">
              <span class="truncate flex-1">{{ localeStore.t('ai.imageSelected') }}</span>
              <button class="text-gray-400 hover:text-gray-300 shrink-0" @click="aiStore.setSourceImage(null)">{{ localeStore.t('ai.remove') }}</button>
            </div>
            <button
              class="btn-primary w-full"
              :disabled="aiStore.isGenerating || !aiStore.sourceImage || !hasValidKey"
              @click="convert"
            >
              <span v-if="aiStore.isGenerating" class="inline-flex items-center gap-1.5"><span class="spinner"></span>{{ localeStore.t('ai.converting') }}</span>
              <span v-else>{{ localeStore.t('ai.convert') }}</span>
            </button>
          </div>

          <!-- Preview -->
          <div v-if="aiStore.generatedImage && !aiStore.isGenerating && !aiStore.error" class="space-y-2">
            <div class="aspect-square rounded border border-gray-800 overflow-hidden bg-gray-900/50">
              <img :src="aiStore.generatedImage" class="w-full h-full pixel-grid" :alt="localeStore.t('ai.previewAlt')" style="object-fit: contain;" />
            </div>
            <button class="btn-primary w-full text-xs" @click="applyAndClose">
              {{ localeStore.t('ai.apply') }}
            </button>
          </div>

          <!-- Error -->
          <div v-if="aiStore.error" class="p-2 rounded text-xs text-red-400 bg-red-900/20">
            {{ aiStore.error }}
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { useAiStore } from '@/stores/aiStore'
import { useAIGenerator } from '@/composables/useAIGenerator'
import { useLocaleStore } from '@/stores/localeStore'

const settingsStore = useSettingsStore()
const aiStore = useAiStore()
const localeStore = useLocaleStore()
const { generateFromText, convertFromImage } = useAIGenerator()

const fileInput = ref(null)
const showKey = ref(false)

const currentApiKey = computed(() => settingsStore.apiKeys[aiStore.currentProvider] || '')
const hasValidKey = computed(() => !!currentApiKey.value)

function changeProvider(e) {
  aiStore.setProvider(e.target.value)
}

function setApiKey(val) {
  settingsStore.apiKeys[aiStore.currentProvider] = val
}

function triggerUpload() {
  fileInput.value?.click()
}

function onFileSelected(event) {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => aiStore.setSourceImage(e.target.result)
    reader.readAsDataURL(file)
  }
}

async function generate() {
  settingsStore.saveAll()
  await generateFromText()
}

async function convert() {
  settingsStore.saveAll()
  await convertFromImage()
}

function applyAndClose() {
  settingsStore.closeAI()
}
</script>

<style scoped>
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active > div:last-child,
.modal-leave-active > div:last-child {
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease;
}
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from > div:last-child {
  transform: scale(0.96);
  opacity: 0;
}
.modal-leave-to > div:last-child {
  transform: scale(0.96);
  opacity: 0;
}
</style>
