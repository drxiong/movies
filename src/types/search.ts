export type SearchStatus = 'idle' | 'loading' | 'success' | 'error'

export type SortField = 'relevance' | 'vote' | 'year' | 'title' | 'addedAt'
export type SortDirection = 'asc' | 'desc'

export interface SortPreference {
  field: SortField
  direction: SortDirection
}
