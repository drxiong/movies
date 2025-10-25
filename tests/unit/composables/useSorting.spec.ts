import { beforeEach, describe, expect, it } from 'vitest'
import { __resetSortingState, useSorting } from '@/composables/useSorting'

const sampleMovies = [
  { id: 1, title: 'Beta', voteAverage: 7.2, releaseDate: '2019-01-01', popularity: 30 },
  { id: 2, title: 'Alpha', voteAverage: 8.6, releaseDate: '2022-05-01', popularity: 10 },
  { id: 3, title: 'Delta', voteAverage: 6.5, releaseDate: '2023-11-10', popularity: 50 },
]

beforeEach(() => {
  __resetSortingState()
  window.localStorage.clear()
})

describe('useSorting composable', () => {
  it('排序评分字段时默认按降序排列', () => {
    const { setField, sortItems } = useSorting('search')
    setField('vote')
    const sorted = sortItems(sampleMovies)
    expect(sorted.map(movie => movie.id)).toEqual([2, 1, 3])
  })

  it('标题字段默认按 A-Z 升序', () => {
    const { setField, sortItems, preference } = useSorting('search')
    setField('title')
    const sorted = sortItems(sampleMovies)
    expect(preference.value.direction).toBe('asc')
    expect(sorted.map(movie => movie.title)).toEqual(['Alpha', 'Beta', 'Delta'])
  })

  it('上映年份字段默认按最新在前', () => {
    const { setField, sortItems } = useSorting('search')
    setField('year')
    const sorted = sortItems(sampleMovies)
    expect(sorted[0].releaseDate).toBe('2023-11-10')
  })

  it('watchlist addedAt 字段按最近添加排序', () => {
    const items = [
      { id: 1, title: 'Movie A', addedAt: '2024-05-05T10:00:00Z' },
      { id: 2, title: 'Movie B', addedAt: '2024-06-01T12:00:00Z' },
    ]
    const { sortItems } = useSorting('watchlist')
    const sorted = sortItems(items)
    expect(sorted[0].id).toBe(2)
  })

  it('保持相关度模式下的原始顺序', () => {
    const { sortItems } = useSorting('search')
    const sorted = sortItems(sampleMovies)
    expect(sorted.map(movie => movie.id)).toEqual(sampleMovies.map(movie => movie.id))
  })

  it('持久化偏好到 localStorage', () => {
    const { setField, setDirection } = useSorting('search')
    setField('title')
    setDirection('desc')

    __resetSortingState({ keepStorage: true })
    const next = useSorting('search')
    expect(next.preference.value.field).toBe('title')
    expect(next.preference.value.direction).toBe('desc')
  })
})
