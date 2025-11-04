import { DataValidationError } from '@/api/validationErrors'

type UnknownRecord = Record<string, unknown>

function isObject(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function ensureObject(value: unknown, message: string): UnknownRecord {
  if (!isObject(value)) {
    throw new DataValidationError(message)
  }
  return value
}

function ensureNumber(value: unknown, message: string): number {
  if (!isNumber(value)) {
    throw new DataValidationError(message)
  }
  return value
}

function ensureString(value: unknown, message: string): string {
  if (!isString(value) || value.trim().length === 0) {
    throw new DataValidationError(message)
  }
  return value
}

function optionalNumber(value: unknown): number | undefined {
  return isNumber(value) ? value : undefined
}

function optionalString(value: unknown): string | undefined {
  return isString(value) && value.length > 0 ? value : undefined
}

function optionalArray<T>(
  value: unknown,
  mapper: (item: unknown, index: number) => T | null,
): T[] {
  if (!Array.isArray(value)) {
    return []
  }
  const result: T[] = []
  value.forEach((item, index) => {
    const mapped = mapper(item, index)
    if (mapped !== null) {
      result.push(mapped)
    }
  })
  return result
}

export interface TmdbMovie {
  id: number
  title: string
  original_title?: string
  poster_path?: string
  release_date?: string
  vote_average: number
  overview?: string
  popularity: number
}

export interface TmdbSearchResponse {
  page: number
  total_pages: number
  total_results: number
  results: TmdbMovie[]
}

export function validateSearchResponse(raw: unknown): TmdbSearchResponse {
  const root = ensureObject(raw, '搜索结果数据格式异常，请稍后再试。')

  const page = ensureNumber(root.page, '搜索结果缺少分页信息，请稍后再试。')
  const totalPages = ensureNumber(root.total_pages, '搜索结果缺少分页信息，请稍后再试。')
  const totalResults = ensureNumber(root.total_results, '搜索结果缺少总数信息，请稍后再试。')
  if (!Array.isArray(root.results)) {
    throw new DataValidationError('搜索结果缺少列表信息，请稍后再试。')
  }
  const results = optionalArray(root.results, (item, index) => {
    if (!isObject(item)) {
      throw new DataValidationError(`搜索结果第 ${index + 1} 条数据格式异常，请稍后再试。`)
    }
    const id = ensureNumber(
      item.id,
      `搜索结果第 ${index + 1} 条缺少影片编号，请稍后再试。`,
    )
    const title = ensureString(
      item.title,
      `搜索结果第 ${index + 1} 条缺少影片标题，请稍后再试。`,
    )

    return {
      id,
      title,
      original_title: optionalString(item.original_title),
      poster_path: optionalString(item.poster_path),
      release_date: optionalString(item.release_date),
      vote_average: optionalNumber(item.vote_average) ?? 0,
      overview: optionalString(item.overview),
      popularity: optionalNumber(item.popularity) ?? 0,
    }
  })

  if (root.results.length > 0 && results.length === 0) {
    throw new DataValidationError('搜索结果内容格式异常，请稍后再试。')
  }

  return {
    page,
    total_pages: totalPages,
    total_results: totalResults,
    results,
  }
}

export interface TmdbMovieDetail {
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

export interface TmdbCreditsResponse {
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

export interface TmdbVideosResponse {
  id: number
  results: Array<{
    id: string
    key: string
    name: string
    site: string
    type: string
  }>
}

export function validateMovieDetailResponse(raw: unknown): TmdbMovieDetail {
  const detail = ensureObject(raw, '影片详情数据格式异常，请稍后再试。')

  return {
    id: ensureNumber(detail.id, '影片详情缺少必要的编号信息，请稍后再试。'),
    title: ensureString(detail.title, '影片详情缺少标题信息，请稍后再试。'),
    original_title: optionalString(detail.original_title),
    poster_path: optionalString(detail.poster_path),
    backdrop_path: optionalString(detail.backdrop_path),
    release_date: optionalString(detail.release_date),
    runtime: optionalNumber(detail.runtime),
    genres: optionalArray(detail.genres, item => {
      if (!isObject(item)) return null
      const name = optionalString(item.name)
      const id = optionalNumber(item.id)
      if (!name || id === undefined) return null
      return { id, name }
    }),
    spoken_languages: optionalArray(detail.spoken_languages, item => {
      if (!isObject(item)) return null
      const code = optionalString(item.iso_639_1)
      const name = optionalString(item.name) ?? optionalString(item.english_name)
      if (!code || !name) return null
      return {
        iso_639_1: code,
        name,
        english_name: optionalString(item.english_name),
      }
    }),
    overview: optionalString(detail.overview),
    vote_average: optionalNumber(detail.vote_average),
    popularity: optionalNumber(detail.popularity),
    homepage: optionalString(detail.homepage),
    status: optionalString(detail.status),
    tagline: optionalString(detail.tagline),
  }
}

export function validateCreditsResponse(raw: unknown): TmdbCreditsResponse {
  const credits = ensureObject(raw, '演职员数据格式异常，请稍后再试。')
  const id = ensureNumber(credits.id, '演职员信息缺少影片编号，请稍后再试。')

  const cast = optionalArray(credits.cast, item => {
    if (!isObject(item)) return null
    const memberId = optionalNumber(item.id)
    const name = optionalString(item.name)
    const order = optionalNumber(item.order)
    if (memberId === undefined || !name || order === undefined) return null
    return {
      id: memberId,
      name,
      character: optionalString(item.character),
      order,
      profile_path: optionalString(item.profile_path),
    }
  })

  const crew = optionalArray(credits.crew, item => {
    if (!isObject(item)) return null
    const memberId = optionalNumber(item.id)
    const name = optionalString(item.name)
    const job = optionalString(item.job)
    if (memberId === undefined || !name || !job) return null
    return {
      id: memberId,
      name,
      job,
      department: optionalString(item.department),
      profile_path: optionalString(item.profile_path),
    }
  })

  return { id, cast, crew }
}

export function validateVideosResponse(raw: unknown): TmdbVideosResponse {
  const videos = ensureObject(raw, '预告片数据格式异常，请稍后再试。')
  const id = ensureNumber(videos.id, '预告片信息缺少影片编号，请稍后再试。')

  const results = optionalArray(videos.results, item => {
    if (!isObject(item)) return null
    const videoId = optionalString(item.id)
    const key = optionalString(item.key)
    const name = optionalString(item.name)
    const site = optionalString(item.site)
    const type = optionalString(item.type)
    if (!videoId || !key || !name || !site || !type) return null
    return { id: videoId, key, name, site, type }
  })

  return { id, results }
}
