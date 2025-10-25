import { render, fireEvent, screen } from '@testing-library/vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { server } from '../msw/server'
import SearchPage from '@/pages/SearchPage.vue'
import { createPinia } from 'pinia'
import ViewUIPlus from 'view-ui-plus'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

beforeEach(() => {
  // reset handlers per test
  server.resetHandlers()
})

async function renderWithProviders() {
  const pinia = createPinia()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/search', name: 'search', component: SearchPage },
      { path: '/movie/:id', name: 'movie-detail', component: { template: '<div />' } },
    ],
  })
  await router.push('/search')
  await router.isReady()
  return render(SearchPage, {
    global: {
      plugins: [pinia, router, ViewUIPlus],
    },
  })
}

describe('SearchPage', () => {
  it('完成搜索后展示结果列表', async () => {
    server.use(
      http.get(`${TMDB_BASE_URL}/search/movie`, ({ request }) => {
        const url = new URL(request.url)
        const query = url.searchParams.get('query')
        expect(query).toBe('Dune')
        return HttpResponse.json({
          page: 1,
          total_pages: 1,
          total_results: 1,
          results: [
            {
              id: 101,
              title: '沙丘',
              original_title: 'Dune',
              poster_path: '/dune.jpg',
              release_date: '2021-10-22',
              vote_average: 8.1,
              overview: 'Epic desert saga.',
              popularity: 50,
            },
          ],
        })
      }),
    )

    await renderWithProviders()

    const input = screen.getByPlaceholderText('搜索电影、导演或关键字')
    await fireEvent.update(input, 'Dune')
    const button = screen.getByRole('button', { name: '搜索' })
    await fireEvent.click(button)

    expect(await screen.findByText('沙丘')).toBeInTheDocument()
    expect(screen.getByText('评分 8.1')).toBeInTheDocument()
  })

  it('当没有结果时显示空状态', async () => {
    server.use(
      http.get(`${TMDB_BASE_URL}/search/movie`, () =>
        HttpResponse.json({ page: 1, total_pages: 1, total_results: 0, results: [] })
      ),
    )

    await renderWithProviders()

    const input = screen.getByPlaceholderText('搜索电影、导演或关键字')
    await fireEvent.update(input, 'Unknown')
    await fireEvent.click(screen.getByRole('button', { name: '搜索' }))

    const emptyMessage = await screen.findByText(
      (_, element) => element?.textContent?.includes('未找到与') ?? false,
      { selector: 'p' },
    )
    expect(emptyMessage).toBeInTheDocument()
  })
})
