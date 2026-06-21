import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'pixauto-license'
const TRIAL_STORAGE_KEY = 'pixauto-trial'
const PRODUCT_ID = 'P002'
const CHECK_DELAY = 5000

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data.product_id !== PRODUCT_ID) return null
    return data
  } catch { return null }
}

function saveLocal(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch {}
}

function clearLocal() {
  try { localStorage.removeItem(STORAGE_KEY) } catch {}
}

function loadTrial() {
  try {
    const raw = localStorage.getItem(TRIAL_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch { return null }
}

function saveTrial(data) {
  try { localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(data)) } catch {}
}

function clearTrial() {
  try { localStorage.removeItem(TRIAL_STORAGE_KEY) } catch {}
}

export const useLicenseStore = defineStore('license', () => {
  const status = ref('loading')
  const licenseKey = ref(null)
  const fingerprint = ref('')
  const error = ref('')
  const trialActive = ref(false)

  let checkTimer = null

  async function init() {
    status.value = 'loading'
    if (checkTimer) clearTimeout(checkTimer)
    checkTimer = setTimeout(async () => {
      await performCheck()
    }, CHECK_DELAY)
  }

  async function performCheck() {
    try {
      const { generateFingerprint } = await import('@/utils/fingerprint')
      fingerprint.value = await generateFingerprint()
    } catch {
      fingerprint.value = 'fingerprint-error'
    }

    const saved = loadLocal()
    if (saved && saved.fingerprint === fingerprint.value) {
      try {
        const { apiVerify } = await import('@/services/licenseService')
        const result = await apiVerify(saved.license_key, fingerprint.value)
        if (result.valid) {
          licenseKey.value = saved.license_key
          status.value = 'authorized'
          return
        }
        if (result.valid === false) {
          clearLocal()
          status.value = 'unauthorized'
          return
        }
      } catch {
        licenseKey.value = saved.license_key
        status.value = 'authorized'
        return
      }
    }

    status.value = 'unauthorized'

    const trial = loadTrial()
    if (trial && trial.fingerprint === fingerprint.value) {
      trialActive.value = true
      status.value = 'trial'
    } else {
      clearTrial()
    }
  }

  async function activate(key) {
    error.value = ''
    const cleanKey = key.replace(/-/g, '').toUpperCase()
    if (cleanKey.length < 5) {
      error.value = '授权码格式无效'
      return false
    }
    try {
      if (!fingerprint.value) {
        const { generateFingerprint } = await import('@/utils/fingerprint')
        fingerprint.value = await generateFingerprint()
      }
      const { apiActivate } = await import('@/services/licenseService')
      const result = await apiActivate(cleanKey, fingerprint.value)
      if (result.success) {
        saveLocal({
          product_id: PRODUCT_ID,
          license_key: cleanKey,
          fingerprint: fingerprint.value,
          activated_at: new Date().toISOString(),
        })
        licenseKey.value = cleanKey
        status.value = 'authorized'
        return true
      }
      error.value = result.error || '激活失败，请检查授权码'
      return false
    } catch (e) {
      error.value = '无法连接授权服务器，请检查网络'
      return false
    }
  }

  async function startTrial() {
    error.value = ''
    if (!fingerprint.value) {
      try {
        const { generateFingerprint } = await import('@/utils/fingerprint')
        fingerprint.value = await generateFingerprint()
      } catch {
        fingerprint.value = 'fingerprint-error'
      }
    }
    saveTrial({
      fingerprint: fingerprint.value,
      trial_started: new Date().toISOString(),
    })
    trialActive.value = true
    status.value = 'trial'

    try {
      const { apiTrial } = await import('@/services/licenseService')
      await apiTrial(fingerprint.value)
    } catch {}
  }

  function destroy() {
    if (checkTimer) clearTimeout(checkTimer)
  }

  return { status, licenseKey, fingerprint, error, trialActive, init, activate, startTrial, destroy }
})
