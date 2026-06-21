<template>
  <div class="panel">
    <h3 class="panel-title">{{ localeStore.t('ai.title') }}</h3>

    <div class="flex gap-1 mb-2.5">
      <button
        :class="['flex-1 text-xs py-1.5 rounded-lg transition-all',
          aiStore.generationMode === 'text2img'
            ? 'bg-gray-700 text-gray-200' : 'text-gray-500 hover:text-gray-400']"
        @click="aiStore.setGenerationMode('text2img')"
      >
        {{ localeStore.t('ai.textMode') }}
      </button>
      <button
        :class="['flex-1 text-xs py-1.5 rounded-lg transition-all',
          aiStore.generationMode === 'img2img'
            ? 'bg-gray-700 text-gray-200' : 'text-gray-500 hover:text-gray-400']"
        @click="aiStore.setGenerationMode('img2img')"
      >
        {{ localeStore.t('ai.imageMode') }}
      </button>
    </div>

    <div v-if="aiStore.generationMode === 'text2img'" class="space-y-2.5">
      <textarea
        v-model="aiStore.prompt"
        :placeholder="localeStore.t('ai.promptPlaceholder')"
        class="input w-full h-16 resize-none"
      />
      <button
        class="btn-primary w-full"
        :disabled="aiStore.isGenerating || !aiStore.prompt.trim()"
        @click="generateFromText"
      >
        <span v-if="aiStore.isGenerating" class="inline-flex items-center gap-1.5"><span class="spinner"></span>{{ localeStore.t('ai.generating') }}</span>
          <span v-else>{{ localeStore.t('ai.generate') }}</span>
      </button>
    </div>

    <div v-else class="space-y-2.5">
      <div
        class="border border-dashed border-gray-700 rounded-lg py-6 text-center cursor-pointer hover:border-gray-600 transition-colors"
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
        :disabled="aiStore.isGenerating || !aiStore.sourceImage"
        @click="convertFromImage"
      >
        <span v-if="aiStore.isGenerating" class="inline-flex items-center gap-1.5"><span class="spinner"></span>{{ localeStore.t('ai.converting') }}</span>
          <span v-else>{{ localeStore.t('ai.convert') }}</span>
      </button>
    </div>

    <div
      v-if="aiStore.generatedImage && !aiStore.isGenerating && !aiStore.error"
      class="mt-2.5"
    >
      <div class="aspect-square rounded border border-gray-800 overflow-hidden bg-gray-900/50">
        <img
          :src="aiStore.generatedImage"
          class="w-full h-full pixel-grid"
          :alt="localeStore.t('ai.previewAlt')"
          style="object-fit: contain;"
        />
      </div>
    </div>

    <div
      v-if="aiStore.error"
      class="mt-2 p-2 rounded text-xs text-red-400 bg-red-900/20"
    >
      {{ aiStore.error }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAiStore } from '@/stores/aiStore'
import { useAIGenerator } from '@/composables/useAIGenerator'
import { useLocaleStore } from '@/stores/localeStore'

const aiStore = useAiStore()
const localeStore = useLocaleStore()
const { generateFromText, convertFromImage } = useAIGenerator()
const fileInput = ref(null)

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
</script>
