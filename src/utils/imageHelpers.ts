import defaultPosterUrl from '@/assets/default-poster.svg'

export type PosterSize = 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780'

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

export function buildPosterUrl(path?: string | null, size: PosterSize = 'w342'): string {
  if (!path) {
    return defaultPosterUrl
  }
  return `${TMDB_IMAGE_BASE}/${size}${path}`
}

export const FALLBACK_POSTER = defaultPosterUrl
