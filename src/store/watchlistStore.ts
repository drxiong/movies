import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { MovieDetail, MovieSummary, WatchlistItem, WatchlistSource } from '@/types/movies'
import { useTelemetry } from '@/composables/useTelemetry'

const STORAGE_KEY = 'tmdb.watchlist.v1'
const BACKUP_KEY = `${STORAGE_KEY}.backup`
const STORAGE_VERSION = 1

interface StoredPayload {
  version: number
  items: WatchlistItem[]
}

type MovieLike = MovieSummary | MovieDetail

export const useWatchlistStore = defineStore('watchlist', () => {
  const items = ref<WatchlistItem[]>([])
  const errorMessage = ref('')
  const telemetry = useTelemetry()

  function hydrateFromStorage() {
    if (typeof window === 'undefined') return
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return

    try {
      const parsed = JSON.parse(raw) as StoredPayload
      if (!parsed || parsed.version !== STORAGE_VERSION || !Array.isArray(parsed.items)) {
        backupCorrupted(raw)
        window.localStorage.removeItem(STORAGE_KEY)
        return
      }
      items.value = parsed.items.map(normalizeItem)
    } catch (error) {
      backupCorrupted(raw)
      window.localStorage.removeItem(STORAGE_KEY)
      errorMessage.value = (error as Error).message ?? '读取待看清单失败，已重置为空。'
    }
  }

  function normalizeItem(item: WatchlistItem): WatchlistItem {
    return {
      movie: toMovieSummary(item.movie),
      addedAt: item.addedAt,
      sourcePage: item.sourcePage ?? 'search',
      notes: item.notes,
    }
  }

  function backupCorrupted(raw: string | null) {
    if (typeof window === 'undefined' || !raw) return
    try {
      window.localStorage.setItem(BACKUP_KEY, raw)
    } catch {
      // ignore backup failures
    }
  }

  function persist() {
    if (typeof window === 'undefined') return
    const payload: StoredPayload = {
      version: STORAGE_VERSION,
      items: items.value,
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch (error) {
      errorMessage.value = (error as Error).message ?? '无法保存待看清单'
    }
  }

  function toMovieSummary(movie: MovieLike): MovieSummary {
    const fallbackOverview =
      'overview' in movie && typeof movie.overview === 'string' && movie.overview.length > 0
        ? movie.overview
        : '暂无简介'
    return {
      id: movie.id,
      title: movie.title,
      originalTitle: movie.originalTitle,
      posterPath: movie.posterPath,
      releaseDate: movie.releaseDate,
      voteAverage: movie.voteAverage,
      overviewSnippet: movie.overviewSnippet ?? fallbackOverview,
      popularity: movie.popularity,
    }
  }

  function add(movie: MovieLike, source: WatchlistSource = 'search') {
    if (isInWatchlist(movie.id)) {
      return
    }
    const entry: WatchlistItem = {
      movie: toMovieSummary(movie),
      addedAt: new Date().toISOString(),
      sourcePage: source,
    }
    items.value = [entry, ...items.value]
    persist()
    telemetry.emit({
      name: 'watchlist_toggled',
      payload: { movieId: movie.id, action: 'add', source },
    })
  }

  function remove(movieId: number, source: WatchlistSource = 'watchlist') {
    const next = items.value.filter(item => item.movie.id !== movieId)
    if (next.length === items.value.length) {
      return
    }
    items.value = next
    persist()
    telemetry.emit({
      name: 'watchlist_toggled',
      payload: { movieId, action: 'remove', source },
    })
  }

  function toggle(movie: MovieLike, source: WatchlistSource = 'search') {
    if (isInWatchlist(movie.id)) {
      remove(movie.id, source)
      return
    }
    add(movie, source)
  }

  function isInWatchlist(movieId: number) {
    return items.value.some(item => item.movie.id === movieId)
  }

  function clearAll() {
    if (items.value.length === 0) return
    items.value = []
    persist()
  }

  const total = computed(() => items.value.length)

  hydrateFromStorage()

  return {
    items,
    total,
    errorMessage,
    add,
    remove,
    toggle,
    clearAll,
    isInWatchlist,
  }
})
