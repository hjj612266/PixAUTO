import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getProviderList } from '@/services/aiService'

export const useAiStore = defineStore('ai', () => {
  // AI 生成状态
  const isGenerating = ref(false)

  // 生成结果图片 (base64)
  const generatedImage = ref(null)

  // 生成模式: 'text2img' | 'img2img'
  const generationMode = ref('text2img')

  // 用户提示词
  const prompt = ref('')

  // 导入的原图 (base64)
  const sourceImage = ref(null)

  // 错误信息
  const error = ref(null)

  // 选择的 AI provider
  const currentProvider = ref(import.meta.env.VITE_AI_PROVIDER || 'openai')

  // 可用 provider 列表
  const providerList = ref(getProviderList())

  function setProvider(id) {
    currentProvider.value = id
  }

  function setPrompt(text) {
    prompt.value = text
  }

  function setGenerationMode(mode) {
    generationMode.value = mode
  }

  function setSourceImage(img) {
    sourceImage.value = img
  }

  function setGeneratedImage(img) {
    generatedImage.value = img
  }

  function setGenerating(val) {
    isGenerating.value = val
  }

  function setError(msg) {
    error.value = msg
  }

  function reset() {
    generatedImage.value = null
    error.value = null
    isGenerating.value = false
  }

  return {
    isGenerating,
    generatedImage,
    generationMode,
    prompt,
    sourceImage,
    error,
    currentProvider,
    providerList,
    setProvider,
    setPrompt,
    setGenerationMode,
    setSourceImage,
    setGeneratedImage,
    setGenerating,
    setError,
    reset
  }
})
