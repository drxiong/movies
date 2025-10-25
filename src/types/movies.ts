export interface MovieSummary {
  id: number
  title: string
  originalTitle?: string
  posterPath?: string
  releaseDate?: string
  voteAverage: number
  overviewSnippet: string
  popularity: number
}

export interface MovieSearchResult {
  page: number
  totalPages: number
  totalResults: number
  results: MovieSummary[]
}

export type WatchlistSource = 'search' | 'detail' | 'watchlist'

export interface WatchlistItem {
  movie: MovieSummary
  addedAt: string
  sourcePage: WatchlistSource
  notes?: string
}

export interface CastMember {
  id: number
  name: string
  character?: string
  profilePath?: string
  order: number
}

export interface CrewMember {
  id: number
  name: string
  job: string
  department?: string
  profilePath?: string
}

export interface VideoAsset {
  id: string
  key: string
  name: string
  site: string
  type: string
  url: string
}

export interface MovieDetail extends MovieSummary {
  overview?: string
  backdropPath?: string
  runtime?: number
  genres: string[]
  spokenLanguages: string[]
  cast: CastMember[]
  crewHighlights: CrewMember[]
  trailers: VideoAsset[]
  homepage?: string
  status?: string
  tagline?: string
}
