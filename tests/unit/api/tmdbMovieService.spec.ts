import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { server } from '../../msw/server'
import { getMovieDetail, clearMovieDetailCache } from '@/api/tmdb/movieService'
import { clearHttpCache } from '@/api/httpClient'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

beforeEach(() => {
  clearMovieDetailCache()
  clearHttpCache()
})

describe('movieService.getMovieDetail', () => {
  it('聚合详情、演职员与预告片信息', async () => {
    server.use(
      http.get(`${TMDB_BASE_URL}/movie/:id`, () =>
        HttpResponse.json({
          id: 42,
          title: 'Interstellar',
          original_title: 'Interstellar',
          poster_path: '/poster.jpg',
          backdrop_path: '/backdrop.jpg',
          release_date: '2014-11-07',
          runtime: 169,
          genres: [
            { id: 1, name: '科幻' },
            { id: 2, name: '冒险' },
          ],
          spoken_languages: [{ iso_639_1: 'en', english_name: 'English' }],
          overview: 'A journey beyond the stars.',
          vote_average: 8.7,
          popularity: 90,
          tagline: 'Mankind was born on Earth. It was never meant to die here.',
          homepage: 'https://example.com/interstellar',
        })
      ),
      http.get(`${TMDB_BASE_URL}/movie/:id/credits`, () =>
        HttpResponse.json({
          id: 42,
          cast: [
            {
              id: 1,
              name: 'Matthew McConaughey',
              character: 'Cooper',
              order: 0,
              profile_path: '/matthew.jpg',
            },
          ],
          crew: [
            { id: 10, name: 'Christopher Nolan', job: 'Director', department: 'Directing' },
            { id: 11, name: 'Jonathan Nolan', job: 'Writer', department: 'Writing' },
          ],
        })
      ),
      http.get(`${TMDB_BASE_URL}/movie/:id/videos`, () =>
        HttpResponse.json({
          id: 42,
          results: [
            { id: 'yt1', key: 'abcd', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' },
            { id: 'vt1', key: 'defg', name: 'Teaser', site: 'Vimeo', type: 'Teaser' },
          ],
        })
      ),
    )

    const detail = await getMovieDetail(42)

    expect(detail.title).toBe('Interstellar')
    expect(detail.runtime).toBe(169)
    expect(detail.cast).toHaveLength(1)
    expect(detail.cast[0]).toMatchObject({ name: 'Matthew McConaughey', character: 'Cooper' })
    expect(detail.crewHighlights[0]).toMatchObject({ name: 'Christopher Nolan', job: 'Director' })
    expect(detail.trailers).toHaveLength(1)
    expect(detail.trailers[0]).toMatchObject({ site: 'YouTube', url: 'https://www.youtube.com/watch?v=abcd' })
  })

  it('在缓存有效期内复用聚合结果', async () => {
    let detailCount = 0
    let creditsCount = 0
    let videosCount = 0

    server.use(
      http.get(`${TMDB_BASE_URL}/movie/:id`, () => {
        detailCount += 1
        return HttpResponse.json({
          id: 7,
          title: 'Cache Test',
          poster_path: null,
          overview: 'Cache sample',
          vote_average: 7.5,
        })
      }),
      http.get(`${TMDB_BASE_URL}/movie/:id/credits`, () => {
        creditsCount += 1
        return HttpResponse.json({
          id: 7,
          cast: [],
          crew: [],
        })
      }),
      http.get(`${TMDB_BASE_URL}/movie/:id/videos`, () => {
        videosCount += 1
        return HttpResponse.json({
          id: 7,
          results: [],
        })
      }),
    )

    await getMovieDetail(7)
    await getMovieDetail(7)

    expect(detailCount).toBe(1)
    expect(creditsCount).toBe(1)
    expect(videosCount).toBe(1)
  })
})
