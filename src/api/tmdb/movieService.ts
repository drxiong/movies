import { httpRequest } from '@/api/httpClient'
import type { MovieDetail, CastMember, CrewMember, VideoAsset } from '@/types/movies'

interface TmdbMovieDetail {
  id: number
  title: string
  original_title?: string
  poster_path?: string | null
  backdrop_path?: string | null
  release_date?: string | null
  runtime?: number | null
  genres?: Array<{ id: number; name: string }>
  spoken_languages?: Array<{ iso_639_1: string; name?: string; english_name?: string }>
  overview?: string | null
  vote_average?: number
  popularity?: number
  homepage?: string | null
  status?: string | null
  tagline?: string | null
}

interface TmdbCreditsResponse {
  id: number
  cast: Array<{
    id: number
    name: string
    character?: string
    order: number
    profile_path?: string | null
  }>
  crew: Array<{
    id: number
    name: string
    job: string
    department?: string
    profile_path?: string | null
  }>
}

interface TmdbVideosResponse {
  id: number
  results: Array<{
    id: string
    key: string
    name: string
    site: string
    type: string
  }>
}

interface MovieDetailOptions {
  language?: string
  signal?: AbortSignal
  cacheTtlMs?: number
}

const DETAIL_CACHE_TTL = 5 * 60 * 1000

const detailCache = new Map<number, { expiresAt: number; payload: MovieDetail }>()

export async function getMovieDetail(movieId: number, options?: MovieDetailOptions): Promise<MovieDetail> {
  const cacheEntry = detailCache.get(movieId)
  if (cacheEntry && cacheEntry.expiresAt > Date.now()) {
    return cacheEntry.payload
  }

  const language = options?.language ?? 'zh-CN'
  const signal = options?.signal

  const [detail, credits, videos] = await Promise.all([
    httpRequest<TmdbMovieDetail>('get', `/movie/${movieId}`, {
      params: { language },
      cacheTtlMs: options?.cacheTtlMs ?? DETAIL_CACHE_TTL,
      signal,
    }),
    httpRequest<TmdbCreditsResponse>('get', `/movie/${movieId}/credits`, {
      params: { language },
      cacheTtlMs: options?.cacheTtlMs ?? DETAIL_CACHE_TTL,
      signal,
    }),
    httpRequest<TmdbVideosResponse>('get', `/movie/${movieId}/videos`, {
      params: { language },
      cacheTtlMs: options?.cacheTtlMs ?? DETAIL_CACHE_TTL,
      signal,
    }),
  ])

  const aggregated = transformMovieDetail(detail, credits, videos)
  detailCache.set(movieId, {
    expiresAt: Date.now() + DETAIL_CACHE_TTL,
    payload: aggregated,
  })
  return aggregated
}

function transformMovieDetail(
  detail: TmdbMovieDetail,
  credits: TmdbCreditsResponse,
  videos: TmdbVideosResponse,
): MovieDetail {
  const cast = buildCast(credits.cast)
  const crewHighlights = buildCrewHighlights(credits.crew)
  const trailers = buildTrailers(videos.results)

  return {
    id: detail.id,
    title: detail.title,
    originalTitle: detail.original_title ?? undefined,
    posterPath: detail.poster_path ?? undefined,
    backdropPath: detail.backdrop_path ?? undefined,
    releaseDate: detail.release_date ?? undefined,
    voteAverage: Number(detail.vote_average?.toFixed(1)) || 0,
    popularity: detail.popularity ?? 0,
    overviewSnippet: buildSnippet(detail.overview),
    overview: detail.overview ?? undefined,
    runtime: detail.runtime ?? undefined,
    genres: (detail.genres ?? []).map(({ name }) => name).filter(Boolean),
    spokenLanguages: (detail.spoken_languages ?? [])
      .map(lang => lang.name ?? lang.english_name)
      .filter((value): value is string => Boolean(value)),
    cast,
    crewHighlights,
    trailers,
    homepage: detail.homepage ?? undefined,
    status: detail.status ?? undefined,
    tagline: detail.tagline ?? undefined,
  }
}

function buildCast(cast: TmdbCreditsResponse['cast']): CastMember[] {
  return [...cast]
    .sort((a, b) => a.order - b.order)
    .slice(0, 12)
    .map(member => ({
      id: member.id,
      name: member.name,
      character: member.character ?? undefined,
      order: member.order,
      profilePath: member.profile_path ?? undefined,
    }))
}

const CREW_HIGHLIGHT_JOBS = new Set(['Director', 'Writer', 'Screenplay', 'Producer'])

function buildCrewHighlights(crew: TmdbCreditsResponse['crew']): CrewMember[] {
  return crew
    .filter(member => CREW_HIGHLIGHT_JOBS.has(member.job))
    .slice(0, 6)
    .map(member => ({
      id: member.id,
      name: member.name,
      job: member.job,
      department: member.department,
      profilePath: member.profile_path ?? undefined,
    }))
}

function buildTrailers(videos: TmdbVideosResponse['results']): VideoAsset[] {
  return videos
    .filter(video => video.site === 'YouTube' && video.type === 'Trailer')
    .slice(0, 4)
    .map(video => ({
      id: video.id,
      key: video.key,
      name: video.name,
      site: video.site,
      type: video.type,
      url: `https://www.youtube.com/watch?v=${video.key}`,
    }))
}

function buildSnippet(text?: string | null) {
  const SNIPPET_LENGTH = 220
  if (!text) return '暂无简介'
  if (text.length <= SNIPPET_LENGTH) return text
  return `${text.slice(0, SNIPPET_LENGTH)}…`
}

export function clearMovieDetailCache() {
  detailCache.clear()
}
