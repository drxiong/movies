import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/search',
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('@/pages/SearchPage.vue'),
    meta: { title: '搜索电影' },
  },
  {
    path: '/movie/:id',
    name: 'movie-detail',
    component: () => import('@/pages/MovieDetailPage.vue'),
    meta: { title: '电影详情' },
    props: route => ({ id: Number(route.params.id) }),
  },
  {
    path: '/watchlist',
    name: 'watchlist',
    component: () => import('@/pages/WatchlistPage.vue'),
    meta: { title: '待看清单' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

router.afterEach(to => {
  const metaTitle = typeof to.meta?.title === 'string' ? to.meta.title : undefined
  if (metaTitle) {
    document.title = `${metaTitle} · TMDB 电影浏览`
  }
})

export default router
