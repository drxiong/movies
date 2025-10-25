import { http, HttpResponse } from 'msw'
import { describe, expect, it, beforeEach } from 'vitest'
import { server } from '../../msw/server'
import { searchMovies } from '@/api/tmdb/searchService'
import { clearHttpCache } from '@/api/httpClient'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

const sampleResponse = {
  page: 1,
  total_pages: 10,
  total_results: 200,
  results: [
    {
      id: 1,
      title: '黑客帝国',
      original_title: 'The Matrix',
      poster_path: '/poster.jpg',
      release_date: '1999-03-31',
      vote_average: 8.5,
      overview: 'A computer hacker learns about reality.',
      popularity: 100,
    },
  ],
}

beforeEach(() => {
  clearHttpCache()
})

describe('searchMovies', () => {
  it('请求 TMDB 搜索接口并返回规整结果', async () => {
    let capturedQuery = ''
    server.use(
      http.get(`${TMDB_BASE_URL}/search/movie`, ({ request }) => {
        const url = new URL(request.url)
        capturedQuery = url.searchParams.get('query') ?? ''
        return HttpResponse.json(sampleResponse)
      }),
    )

    const result = await searchMovies({ query: 'matrix' })

    expect(capturedQuery).toBe('matrix')
    expect(result.results).toHaveLength(1)
    expect(result.results[0]).toMatchObject({
      id: 1,
      title: '黑客帝国',
      originalTitle: 'The Matrix',
      posterPath: '/poster.jpg',
    })
  })

  it('在缓存 TTL 内复用响应', async () => {
    let requestCount = 0
    server.use(
      http.get(`${TMDB_BASE_URL}/search/movie`, () => {
        requestCount += 1
        return HttpResponse.json(sampleResponse)
      }),
    )

    await searchMovies({ query: 'dune' })
    await searchMovies({ query: 'dune' })

    expect(requestCount).toBe(1)
  })

  it('收到 429 时抛出错误', async () => {
    server.use(
      http.get(`${TMDB_BASE_URL}/search/movie`, () =>
        HttpResponse.json(
          { status_code: 25, status_message: 'Rate limit' },
          { status: 429, headers: { 'retry-after': '5' } },
        ),
      ),
    )

    await expect(searchMovies({ query: 'limit' })).rejects.toHaveProperty('code', 429)
  })
})
