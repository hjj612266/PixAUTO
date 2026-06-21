const PROVIDER = import.meta.env.VITE_AI_PROVIDER || 'openai'

function getStored() {
  try {
    const raw = localStorage.getItem('pixauto-settings')
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

function storedApiKey(id) {
  const s = getStored()
  return s.apiKeys?.[id] || ''
}

function storedModel(id) {
  const s = getStored()
  return s.apiModels?.[id] || ''
}

const config = {
  qwen: {
    baseURL: import.meta.env.VITE_QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/api/v1',
    apiKey: import.meta.env.VITE_QWEN_API_KEY || '',
    model: import.meta.env.VITE_QWEN_MODEL || 'wanx-v1',
    label: '通义千问 (Qwen)',
  },
  seedream: {
    baseURL: import.meta.env.DEV
      ? '/ark-api'
      : (import.meta.env.VITE_SEEDREAM_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3'),
    apiKey: import.meta.env.VITE_SEEDREAM_API_KEY || '',
    model: import.meta.env.VITE_SEEDREAM_MODEL || 'seedream-2.0',
    label: 'Seedream (豆包)',
  },
  openai: {
    baseURL: import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1',
    apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
    model: import.meta.env.VITE_OPENAI_MODEL || 'dall-e-3',
    label: 'OpenAI',
  },
}

export function getProviderList() {
  return Object.entries(config).map(([id, c]) => ({ id, label: c.label }))
}

function resolveConfig(id) {
  const c = config[id]
  if (!c) return null
  return {
    ...c,
    apiKey: storedApiKey(id) || c.apiKey,
    model: storedModel(id) || c.model,
  }
}

function proxyImageUrl(url) {
  if (!import.meta.env.DEV) return url
  const match = url.match(/^https:\/\/ark-content-generation-v2-cn-beijing\.tos-cn-beijing\.volces\.com(\/.+)/)
  return match ? `/ark-img${match[1]}` : url
}

async function fetchJSON(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) {
    let msg = `API 请求失败: ${response.status}`
    try { const err = await response.json(); msg = err.message || msg } catch {}
    throw new Error(msg)
  }
  return response.json()
}

async function qwenGenerateImage(prompt) {
  const c = resolveConfig('qwen')
  if (!c.apiKey) throw new Error('请设置 Qwen API 密钥')

  const task = await fetchJSON(`${c.baseURL}/services/aigc/text2image/image-synthesis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${c.apiKey}` },
    body: JSON.stringify({ model: 'wanx-v1', input: { prompt }, parameters: { size: '512x512', n: 1 } }),
  })

  const taskId = task.output?.task_id
  if (!taskId) throw new Error('Qwen: 未获取到 task_id')

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 2000))
    const result = await fetchJSON(`${c.baseURL}/tasks/${taskId}`, {
      headers: { 'Authorization': `Bearer ${c.apiKey}` },
    })
    const status = result.output?.task_status
    if (status === 'SUCCEEDED') {
      const url = result.output?.results?.[0]?.url
      if (url) return url
      throw new Error('Qwen: 结果中无图片 URL')
    }
    if (status === 'FAILED') throw new Error(`Qwen: 生成失败 — ${result.output?.message || ''}`)
  }
  throw new Error('Qwen: 生成超时')
}

async function seedreamGenerateImage(prompt) {
  const c = resolveConfig('seedream')
  if (!c.apiKey) throw new Error('请设置 Seedream API 密钥')

  const body = { model: c.model, prompt, size: '1920x1920', n: 1 }
  const result = await fetchJSON(`${c.baseURL}/images/generations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${c.apiKey}` },
    body: JSON.stringify(body),
  })
  const url = result.data?.[0]?.url || result.data?.[0]?.b64_json
  if (url) return url.startsWith('data:') ? url : proxyImageUrl(url)
  throw new Error('Seedream: 未获取到图片')
}

async function openaiGenerateImage(prompt) {
  const c = resolveConfig('openai')
  if (!c.apiKey) throw new Error('请设置 OpenAI API 密钥')

  const body = {
    model: c.model,
    prompt: `Cartoon pixel art style with thick outlines: ${prompt}`,
    n: 1, size: '1024x1024',
  }
  const result = await fetchJSON(`${c.baseURL}/images/generations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${c.apiKey}` },
    body: JSON.stringify(body),
  })
  const url = result.data?.[0]?.url
  if (url) return url
  throw new Error('OpenAI: 未获取到图片')
}

const generators = {
  qwen: qwenGenerateImage,
  seedream: seedreamGenerateImage,
  openai: openaiGenerateImage,
}

export async function textToPixelArt(prompt, targetSize, provider) {
  const p = provider || PROVIDER
  const gen = generators[p]
  if (!gen) throw new Error(`不支持的 AI provider: ${p}`)

  const pixelPrompt = `Cartoon style with thick black outlines, flat bright colors, pixel art look, no text: ${prompt}`
  const imageUrl = await gen(pixelPrompt)
  return { imageUrl, targetSize }
}

export async function imageToPixelArt(base64Image, targetSize, provider) {
  const p = provider || PROVIDER
  const gen = generators[p]
  if (!gen) throw new Error(`不支持的 AI provider: ${p}`)

  if (p === 'seedream') {
    const c = resolveConfig('seedream')
    const body = {
      model: c.model,
      prompt: `Convert this image to cartoon pixel art with thick black outlines, flat colors, pixel style. Image: ${base64Image}`,
      size: '1920x1920', n: 1,
    }
    const result = await fetchJSON(`${c.baseURL}/images/generations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${c.apiKey}` },
      body: JSON.stringify(body),
    })
    const url = result.data?.[0]?.url || result.data?.[0]?.b64_json
    if (url) return { imageUrl: url.startsWith('data:') ? url : proxyImageUrl(url), targetSize }
    throw new Error('Seedream: 未获取到图片')
  }

  const pixelPrompt = `Convert this image to cartoon pixel art with thick black outlines, flat colors, pixel style`
  const imageUrl = await gen(pixelPrompt)
  return { imageUrl, targetSize }
}
