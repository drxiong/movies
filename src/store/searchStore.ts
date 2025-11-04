import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MovieSummary, MovieSearchResult } from '@/types/movies'
import type { SearchStatus, SortPreference } from '@/types/search'
import { searchMovies } from '@/api/tmdb/searchService'
import { useTelemetry } from '@/composables/useTelemetry'
import { DataValidationError } from '@/api/validationErrors'

const DEFAULT_SORT: SortPreference = {
  field: 'relevance',
  direction: 'desc',
}

export const useSearchStore = defineStore('search', () => {
  const telemetry = useTelemetry()

  const query = ref('')
  const lastSubmittedQuery = ref('')
  const page = ref(1)
  const totalPages = ref(0)
  const totalResults = ref(0)
  const results = ref<MovieSummary[]>([])
  const status = ref<SearchStatus>('idle')
  const errorMessage = ref('')
  const sort = ref<SortPreference>({ ...DEFAULT_SORT })
  const activeController = ref<AbortController | null>(null)
  const isLoadingMore = ref(false)

  const hasSubmitted = computed(() => lastSubmittedQuery.value.length > 0)
  const hasMore = computed(() => page.value < totalPages.value)

  function setQuery(value: string) {
    query.value = value
  }

  function resetResults() {
    results.value = []
    totalPages.value = 0
    totalResults.value = 0
    page.value = 1
  }

  async function performSearch(targetPage = 1, options?: { append?: boolean }) {
    const trimmed = query.value.trim()
    if (!trimmed) {
      resetResults()
      status.value = 'idle'
      errorMessage.value = ''
      lastSubmittedQuery.value = ''
      return
    }

    activeController.value?.abort()
    const controller = new AbortController()
    activeController.value = controller

    const shouldAppend = Boolean(options?.append && targetPage > 1)

    if (shouldAppend) {
      if (!hasMore.value) {
        return
      }
      isLoadingMore.value = true
    } else {
      if (targetPage === 1) {
        resetResults()
      }
      status.value = 'loading'
      errorMessage.value = ''
    }
    page.value = targetPage

    try {
      const response = await searchMovies({
        query: trimmed,
        page: targetPage,
        signal: controller.signal,
      })
      applySearchResponse(response, trimmed, shouldAppend)
    } catch (error) {
      if ((error as Error).name === 'CanceledError') {
        return
      }
      if (error instanceof DataValidationError) {
        status.value = 'error'
        errorMessage.value = error.message
        return
      }
      if (shouldAppend) {
        errorMessage.value = (error as Error).message ?? '加载更多失败，请稍后再试'
      } else {
        status.value = 'error'
        errorMessage.value = (error as Error).message ?? '搜索失败，请稍后再试'
      }
    } finally {
      if (activeController.value === controller) {
        activeController.value = null
      }
      if (shouldAppend) {
        isLoadingMore.value = false
      }
    }
  }

  function applySearchResponse(response: MovieSearchResult, submittedQuery: string, append = false) {
    results.value = append ? [...results.value, ...response.results] : response.results
    page.value = response.page
    totalPages.value = response.totalPages
    totalResults.value = response.totalResults
    if (!append) {
      lastSubmittedQuery.value = submittedQuery
      status.value = 'success'
    }

    telemetry.emit({
      name: 'search_submitted',
      payload: {
        query: submittedQuery,
        page: response.page,
        hasResults: response.results.length > 0,
      },
    })
  }

  return {
    // state
    query,
    lastSubmittedQuery,
    page,
    totalPages,
    totalResults,
    results,
    status,
    errorMessage,
    sort,
    hasSubmitted,
    hasMore,
    isLoadingMore,
    // actions
    setQuery,
    performSearch,
  }
})
