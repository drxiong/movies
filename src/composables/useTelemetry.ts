import { ref } from 'vue'
import type { WatchlistSource } from '@/types/movies'

export type TelemetryEvent =
  | { name: 'search_submitted'; payload: { query: string; page: number; hasResults: boolean } }
  | { name: 'movie_detail_viewed'; payload: { movieId: number } }
  | {
      name: 'watchlist_toggled'
      payload: { movieId: number; action: 'add' | 'remove'; source: WatchlistSource }
    }
  | { name: 'sort_changed'; payload: { target: 'search' | 'watchlist'; field: string; direction: string } }
  | { name: 'api_error'; payload: { endpoint: string; code: number; retryAfter?: number } }

const eventsBuffer = ref<TelemetryEvent[]>([])

type TelemetryWindow = Window & { __telemetryHook__?: (event: TelemetryEvent) => void }

export function useTelemetry() {
  function emit(event: TelemetryEvent) {
    eventsBuffer.value.push(event)
    if (eventsBuffer.value.length > 50) {
      eventsBuffer.value.shift()
    }

    if (import.meta.env.DEV) {
      console.info('[telemetry]', event)
    }

    if (typeof window !== 'undefined') {
      const hook = (window as TelemetryWindow).__telemetryHook__
      hook?.(event)
    }
  }

  return {
    emit,
    events: eventsBuffer,
  }
}
