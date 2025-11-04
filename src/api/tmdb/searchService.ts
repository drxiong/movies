import { httpRequest } from '@/api/httpClient'
import type { MovieSearchResult, MovieSummary } from '@/types/movies'
import { validateSearchResponse, type TmdbMovie } from '@/api/tmdb/validators'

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
  const rawResponse = await httpRequest('get', '/search/movie', {
    params: {
      query: options.query,
      page: options.page ?? 1,
      language: options.language ?? 'zh-CN',
      include_adult: false,
    },
    cacheTtlMs: 30_000,
    signal: options.signal,
  })
  const response = validateSearchResponse(rawResponse)

  return {
    page: response.page,
    totalPages: response.total_pages,
    totalResults: response.total_results,
    results: response.results.map(toMovieSummary),
  }
}
