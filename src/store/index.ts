import { createPinia } from 'pinia'
import type { App } from 'vue'
// import { initializeSortingPreferences } from '@/composables/useSorting'

const pinia = createPinia()

export function installStore(app: App) {
  app.use(pinia)
  // initializeSortingPreferences()
}

export type AppStore = typeof pinia
