import { readonly, ref } from 'vue'

const isOnline = ref(typeof navigator === 'undefined' ? true : navigator.onLine)
const isRateLimited = ref(false)
const retryAfterSeconds = ref<number | null>(null)
let rateLimitResetAt: number | null = null

function updateOnlineStatus() {
  isOnline.value = typeof navigator === 'undefined' ? true : navigator.onLine
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', updateOnlineStatus)
  window.addEventListener('offline', updateOnlineStatus)
  window.setInterval(() => {
    if (!rateLimitResetAt) return
    const remaining = Math.max(0, Math.ceil((rateLimitResetAt - Date.now()) / 1000))
    retryAfterSeconds.value = remaining
    if (remaining === 0) {
      clearRateLimit()
    }
  }, 1000)
}

function setRateLimited(seconds?: number) {
  isRateLimited.value = true
  const duration = seconds && Number.isFinite(seconds) ? seconds : 30
  retryAfterSeconds.value = duration
  rateLimitResetAt = Date.now() + duration * 1000
}

function clearRateLimit() {
  isRateLimited.value = false
  retryAfterSeconds.value = null
  rateLimitResetAt = null
}

export function useNetworkStatus() {
  return {
    isOnline: readonly(isOnline),
    isRateLimited: readonly(isRateLimited),
    retryAfterSeconds: readonly(retryAfterSeconds),
    setRateLimited,
    clearRateLimit,
  }
}
