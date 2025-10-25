import { render, screen } from '@testing-library/vue'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import ViewUIPlus, { Message } from 'view-ui-plus'
import MovieDetailPage from '@/pages/MovieDetailPage.vue'
import { useMovieDetailStore } from '@/store/movieDetailStore'
import { clearMovieDetailCache } from '@/api/tmdb/movieService'
import { clearHttpCache } from '@/api/httpClient'
import { server } from '../msw/server'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

async function renderPage(props?: { id?: number }) {
  const pinia = createPinia()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/search', name: 'search', component: { template: '<div />' } },
      { path: '/movie/:id', name: 'movie-detail', component: { template: '<div />' } },
    ],
  })
  const detailStore = useMovieDetailStore(pinia)
  detailStore.reset()
  const targetId = props?.id ?? 42
  await router.push(`/movie/${targetId}`)
  await router.isReady()

  return render(MovieDetailPage, {
    props: { id: targetId, ...props },
    global: {
      plugins: [pinia, router, ViewUIPlus],
    },
  })
}

beforeEach(() => {
  clearMovieDetailCache()
  clearHttpCache()
  vi.spyOn(Message, 'error').mockImplementation(() => undefined as never)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('MovieDetailPage', () => {
  it('成功渲染电影详情信息', async () => {
    server.use(
      http.get(`${TMDB_BASE_URL}/movie/:id`, () =>
        HttpResponse.json({
          id: 42,
          title: 'Interstellar',
          poster_path: '/poster.jpg',
          release_date: '2014-11-07',
          runtime: 169,
          genres: [{ id: 1, name: '科幻' }],
          spoken_languages: [{ english_name: 'English' }],
          overview: 'A journey beyond the stars.',
          vote_average: 8.7,
        })
      ),
      http.get(`${TMDB_BASE_URL}/movie/:id/credits`, () =>
        HttpResponse.json({
          id: 42,
          cast: [
            { id: 1, name: 'Matthew McConaughey', character: 'Cooper', order: 0, profile_path: null },
          ],
          crew: [{ id: 10, name: 'Christopher Nolan', job: 'Director', department: 'Directing' }],
        })
      ),
      http.get(`${TMDB_BASE_URL}/movie/:id/videos`, () =>
        HttpResponse.json({ id: 42, results: [{ id: 'yt1', key: 'abcd', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }] })
      ),
    )

    await renderPage()

    expect(await screen.findByText('Interstellar')).toBeInTheDocument()
    expect(screen.getByText(/TMDB 评分/)).toBeInTheDocument()
    expect(screen.getByText('主要演员')).toBeInTheDocument()
    expect(screen.getByText('预告片')).toBeInTheDocument()
  })

  it('请求失败时显示错误提示与重试按钮', async () => {
    server.use(
      http.get(`${TMDB_BASE_URL}/movie/:id`, () =>
        HttpResponse.json({ status_message: 'Server error' }, { status: 500 })
      ),
      http.get(`${TMDB_BASE_URL}/movie/:id/credits`, () =>
        HttpResponse.json({ status_message: 'Server error' }, { status: 500 })
      ),
      http.get(`${TMDB_BASE_URL}/movie/:id/videos`, () =>
        HttpResponse.json({ status_message: 'Server error' }, { status: 500 })
      ),
    )

    await renderPage()

    expect(await screen.findByText('Server error')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '重试' })).toBeEnabled()
  })
})
