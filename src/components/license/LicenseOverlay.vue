<template>
  <Teleport to="body">
    <Transition name="gate">
      <div v-if="show" class="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-950/90 backdrop-blur-sm">
        <div class="w-full max-w-md mx-4">
          <div class="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
            <div class="text-center mb-6">
              <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent-500 to-purple-600 flex items-center justify-center text-2xl">
                <svg viewBox="0 0 32 32" class="w-7 h-7" fill="none">
                  <rect width="32" height="32" fill="transparent" rx="4"/>
                  <rect x="3" y="3" width="26" height="26" fill="rgba(255,255,255,0.15)" rx="3"/>
                  <rect x="5" y="5" width="5" height="5" fill="#5b7dce"/>
                  <rect x="12" y="5" width="5" height="5" fill="#d4a65a"/>
                  <rect x="19" y="5" width="5" height="5" fill="#6bbf8a"/>
                  <rect x="5" y="12" width="5" height="5" fill="#8b7bbf"/>
                  <rect x="12" y="12" width="5" height="5" fill="#d47a9e"/>
                  <rect x="19" y="12" width="5" height="5" fill="#d4945a"/>
                  <rect x="5" y="19" width="5" height="5" fill="#c96a6a"/>
                  <rect x="12" y="19" width="5" height="5" fill="#5abfb5"/>
                  <rect x="19" y="19" width="5" height="5" fill="#d4b84a"/>
                </svg>
              </div>
              <h2 class="text-xl font-semibold text-gray-100">{{ localeStore.t('license.title') }}</h2>
              <p class="text-sm text-gray-500 mt-2">{{ localeStore.t('license.subtitle') }}</p>
            </div>

            <div v-if="licenseStore.error" class="mb-4 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {{ licenseStore.error }}
            </div>

            <div class="space-y-3">
              <div>
                <input
                  v-model="keyInput"
                  type="text"
                  class="input w-full text-center font-mono tracking-wider text-sm"
                  :placeholder="localeStore.t('license.placeholder')"
                  @keydown.enter="doActivate"
                />
              </div>
              <button class="btn-primary w-full justify-center py-2.5" :disabled="activating" @click="doActivate">
                <span v-if="activating" class="spinner mr-2" />
                {{ activating ? localeStore.t('license.activating') : localeStore.t('license.activate') }}
              </button>
              <div class="flex items-center gap-2">
                <div class="flex-1 h-px bg-gray-800" />
                <span class="text-xs text-gray-600">or</span>
                <div class="flex-1 h-px bg-gray-800" />
              </div>
              <button class="btn-secondary w-full justify-center py-2.5" @click="doTrial">
                {{ localeStore.t('license.trial') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useLicenseStore } from '@/stores/licenseStore'
import { useLocaleStore } from '@/stores/localeStore'

const props = defineProps({ show: Boolean })
const licenseStore = useLicenseStore()
const localeStore = useLocaleStore()

const keyInput = ref('')
const activating = ref(false)

async function doActivate() {
  if (activating.value) return
  activating.value = true
  await licenseStore.activate(keyInput.value)
  activating.value = false
}

async function doTrial() {
  await licenseStore.startTrial()
}

watch(() => props.show, (v) => {
  if (!v) keyInput.value = ''
})
</script>

<style scoped>
.gate-enter-active { transition: opacity 0.35s ease; }
.gate-leave-active { transition: opacity 0.25s ease; }
.gate-enter-from, .gate-leave-to { opacity: 0; }
</style>
