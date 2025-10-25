import { httpRequest } from '@/api/httpClient'
import type { MovieSearchResult, MovieSummary } from '@/types/movies'

interface TmdbMovie {
  id: number
  title: string
  original_title?: string
  poster_path?: string
  release_date?: string
  vote_average: number
  overview?: string
  popularity: number
}

interface TmdbSearchResponse {
  page: number
  total_pages: number
  total_results: number
  results: TmdbMovie[]
}

export interface SearchMoviesOptions {
  query: string
  page?: number
  language?: string
  signal?: AbortSignal
}

const SNIPPET_LENGTH = 220

function toMovieSummary(movie: TmdbMovie): MovieSummary {
  return {
    id: movie.id,
    title: movie.title,
    originalTitle: movie.original_title,
    posterPath: movie.poster_path ?? undefined,
    releaseDate: movie.release_date ?? undefined,
    voteAverage: Number(movie.vote_average?.toFixed(1)) || 0,
    overviewSnippet: buildSnippet(movie.overview),
    popularity: movie.popularity ?? 0,
  }
}

function buildSnippet(text?: string) {
  if (!text) return '暂无简介'
  if (text.length <= SNIPPET_LENGTH) return text
  return `${text.slice(0, SNIPPET_LENGTH)}…`
}

export async function searchMovies(options: SearchMoviesOptions): Promise<MovieSearchResult> {
  const response = await httpRequest<TmdbSearchResponse>('get', '/search/movie', {
    params: {
      query: options.query,
      page: options.page ?? 1,
      language: options.language ?? 'zh-CN',
      include_adult: false,
    },
    cacheTtlMs: 30_000,
    signal: options.signal,
  })

  return {
    page: response.page,
    totalPages: response.total_pages,
    totalResults: response.total_results,
    results: response.results.map(toMovieSummary),
  }
}
