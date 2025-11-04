import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { getMovieDetail } from '@/api/tmdb/movieService'
import type { MovieDetail } from '@/types/movies'
import type { HttpError } from '@/api/httpClient'
import { useTelemetry } from '@/composables/useTelemetry'
import { DataValidationError } from '@/api/validationErrors'

export type DetailStatus = 'idle' | 'loading' | 'success' | 'error'

export const useMovieDetailStore = defineStore('movieDetail', () => {
  const movie = ref<MovieDetail | null>(null)
  const status = ref<DetailStatus>('idle')
  const errorMessage = ref('')
  const lastLoadedId = ref<number | null>(null)
  const telemetry = useTelemetry()
  const activeController = ref<AbortController | null>(null)

  async function loadMovie(id: number, options?: { force?: boolean }) {
    if (!id) {
      return
    }
    if (!options?.force && lastLoadedId.value === id && status.value === 'success') {
      return
    }

    activeController.value?.abort()
    const controller = new AbortController()
    activeController.value = controller

    status.value = 'loading'
    errorMessage.value = ''

    try {
      const detail = await getMovieDetail(id, { signal: controller.signal })
      movie.value = detail
      lastLoadedId.value = id
      status.value = 'success'

      telemetry.emit({
        name: 'movie_detail_viewed',
        payload: { movieId: id },
      })
    } catch (error) {
      if ((error as Error).name === 'CanceledError' || (error as DOMException).name === 'AbortError') {
        return
      }
      status.value = 'error'
      if (error instanceof DataValidationError) {
        errorMessage.value = error.message
        telemetry.emit({
          name: 'api_error',
          payload: {
            endpoint: `/movie/${id}`,
            code: 0,
            retryAfter: undefined,
          },
        })
        return
      }
      const httpError = error as HttpError
      const detailsMessage =
        typeof httpError.details === 'object' && httpError.details
          ? (httpError.details as { status_message?: string }).status_message
          : undefined
      errorMessage.value = detailsMessage || httpError.message || '详情加载失败，请稍后再试'

      telemetry.emit({
        name: 'api_error',
        payload: {
          endpoint: `/movie/${id}`,
          code: httpError.code ?? 0,
          retryAfter: httpError.retryAfter,
        },
      })
    } finally {
      if (activeController.value === controller) {
        activeController.value = null
      }
    }
  }

  async function retry() {
    if (!lastLoadedId.value) {
      return
    }
    await loadMovie(lastLoadedId.value, { force: true })
  }

  function reset() {
    activeController.value?.abort()
    movie.value = null
    status.value = 'idle'
    errorMessage.value = ''
    lastLoadedId.value = null
    activeController.value = null
  }

  const hasMovie = computed(() => Boolean(movie.value))

  return {
    movie,
    status,
    errorMessage,
    lastLoadedId,
    hasMovie,
    loadMovie,
    retry,
    reset,
  }
})
