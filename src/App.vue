<template>
  <div class="flex flex-col h-screen" :class="{ 'pointer-events-none select-none': gateActive }">
    <AppHeader />
    <main class="flex-1 flex overflow-hidden">
      <aside class="w-56 flex-shrink-0 border-r border-gray-800/80 p-3 space-y-3 overflow-y-auto">
        <ToolBar />
        <ColorPalette />
        <BrushSettings />
      </aside>
      <section class="flex-1 flex items-center justify-center overflow-auto bg-gray-950/50">
        <PixelCanvas />
      </section>
      <aside class="w-72 flex-shrink-0 border-l border-gray-800/80 p-3 space-y-3 overflow-y-auto">
        <AIGenerator />
        <ExportPanel />
      </aside>
    </main>
    <SettingsDrawer />
    <AIGenerationDialog />
    <StatusBar />
  </div>
  <LicenseOverlay :show="gateActive" />
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import AppHeader from './components/layout/AppHeader.vue'
import ToolBar from './components/tools/ToolBar.vue'
import ColorPalette from './components/tools/ColorPalette.vue'
import BrushSettings from './components/tools/BrushSettings.vue'
import PixelCanvas from './components/canvas/PixelCanvas.vue'
import AIGenerator from './components/ai/AIGenerator.vue'
import ExportPanel from './components/export/ExportPanel.vue'
import SettingsDrawer from './components/settings/SettingsDrawer.vue'
import AIGenerationDialog from './components/ai/AIGenerationDialog.vue'
import StatusBar from './components/layout/StatusBar.vue'
import LicenseOverlay from './components/license/LicenseOverlay.vue'
import { useKeyboard } from './composables/useKeyboard'
import { useLicenseStore } from './stores/licenseStore'

useKeyboard()
const licenseStore = useLicenseStore()

const gateActive = computed(() => licenseStore.status === 'unauthorized')

onMounted(() => licenseStore.init())
onUnmounted(() => licenseStore.destroy())
</script>
