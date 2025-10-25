import { computed, reactive, ref } from 'vue'
import type { Ref } from 'vue'
import type { SortDirection, SortField, SortPreference } from '@/types/search'

export type SortTarget = 'search' | 'watchlist'

const STORAGE_KEY = 'tmdb.sortPref.v1'

interface SortPreferencesRecord {
  [key: string]: SortPreference | undefined
}

const DEFAULT_PREFERENCES: Record<SortTarget, SortPreference> = {
  search: { field: 'relevance', direction: 'desc' },
  watchlist: { field: 'addedAt', direction: 'desc' },
}

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })

type SortableMovieLike = {
  title?: string
  voteAverage?: number
  releaseDate?: string | null
  popularity?: number
  addedAt?: string | number | Date | null
}

const targetStates = new Map<SortTarget, Ref<SortPreference>>()
let persistedPreferences: SortPreferencesRecord | null = null

function readFromStorage(): SortPreferencesRecord {
  if (typeof window === 'undefined') {
    return {}
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as SortPreferencesRecord
    return parsed ?? {}
  } catch {
    return {}
  }
}

function writeToStorage(record: SortPreferencesRecord) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch {
    // ignore quota errors
  }
}

function ensurePreferencesLoaded() {
  if (persistedPreferences) {
    return
  }
  persistedPreferences = readFromStorage()
}

function persistPreference(target: SortTarget, value: SortPreference) {
  if (typeof window === 'undefined') {
    return
  }
  ensurePreferencesLoaded()
  persistedPreferences = persistedPreferences ?? {}
  persistedPreferences[target] = { ...value }
  writeToStorage(persistedPreferences)
}

function defaultDirection(field: SortField): SortDirection {
  if (field === 'title') {
    return 'asc'
  }
  return 'desc'
}

function normalizePreference(target: SortTarget, override?: SortPreference) {
  const base = override ?? persistedPreferences?.[target]
  return base ? { ...base } : { ...DEFAULT_PREFERENCES[target] }
}

function ensureState(target: SortTarget) {
  ensurePreferencesLoaded()
  if (!targetStates.has(target)) {
    targetStates.set(target, ref<SortPreference>(normalizePreference(target)))
  }
  const state = targetStates.get(target)!
  persistPreference(target, state.value)
  return state
}

function compareByField(
  field: SortField,
  a: SortableMovieLike,
  b: SortableMovieLike,
  collator: Intl.Collator,
) {
  switch (field) {
    case 'vote':
      return (a.voteAverage ?? -Infinity) - (b.voteAverage ?? -Infinity)
    case 'year':
      return normalizeYear(a.releaseDate) - normalizeYear(b.releaseDate)
    case 'title': {
      return collator.compare(a.title ?? '', b.title ?? '')
    }
    case 'addedAt':
      return normalizeTimestamp(a.addedAt) - normalizeTimestamp(b.addedAt)
    case 'relevance':
    default:
      return (a.popularity ?? 0) - (b.popularity ?? 0)
  }
}

function normalizeYear(date?: string | null) {
  if (!date) return 0
  const year = Number.parseInt(date.slice(0, 4), 10)
  return Number.isNaN(year) ? 0 : year
}

function normalizeTimestamp(value?: string | number | Date | null) {
  if (!value) return 0
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? 0 : timestamp
}

export function initializeSortingPreferences() {
  ensurePreferencesLoaded()
  ;(['search', 'watchlist'] as SortTarget[]).forEach(target => {
    const state = ensureState(target)
    persistPreference(target, state.value)
  })
}

export function useSorting(target: SortTarget, overrideDefault?: SortPreference) {
  ensurePreferencesLoaded()
  if (overrideDefault) {
    persistedPreferences = persistedPreferences ?? {}
    if (!persistedPreferences[target]) {
      persistedPreferences[target] = overrideDefault
    }
  }

  const preference = ensureState(target)

  function setField(field: SortField) {
    if (preference.value.field === field) {
      return
    }
    preference.value = reactive({
      field,
      direction: defaultDirection(field),
    })
    persistPreference(target, preference.value)
  }

  function setDirection(direction: SortDirection) {
    if (preference.value.direction === direction) {
      return
    }
    preference.value = reactive({
      ...preference.value,
      direction,
    })
    persistPreference(target, preference.value)
  }

  function toggleDirection() {
    setDirection(preference.value.direction === 'asc' ? 'desc' : 'asc')
  }

  function sortItems<T extends SortableMovieLike>(items: T[]) {
    if (!Array.isArray(items)) return []
    if (preference.value.field === 'relevance') {
      return [...items]
    }
    return [...items].sort((a, b) => {
      const diff = compareByField(preference.value.field, a, b, collator)
      return preference.value.direction === 'asc' ? diff : -diff
    })
  }

  const label = computed(() => preference.value.field)

  return {
    preference,
    label,
    setField,
    setDirection,
    toggleDirection,
    sortItems,
  }
}

export function __resetSortingState(options?: { keepStorage?: boolean }) {
  targetStates.clear()
  if (!options?.keepStorage && typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY)
  }
  persistedPreferences = null
}
