import { fireEvent, render, screen } from '@testing-library/vue'
import { beforeEach, describe, expect, it } from 'vitest'
import SortingControls from '@/components/common/SortingControls.vue'
import { __resetSortingState } from '@/composables/useSorting'

const fields = [
  { field: 'relevance', label: '相关度' },
  { field: 'vote', label: '评分' },
  { field: 'year', label: '上映年份' },
  { field: 'title', label: '标题 A-Z' },
] as const

function renderComponent() {
  return render(SortingControls, {
    props: {
      target: 'search',
      fields,
    },
  })
}

beforeEach(() => {
  __resetSortingState()
  window.localStorage.clear()
})

describe('SortingControls component', () => {
  it('切换字段时更新状态文案', async () => {
    renderComponent()
    const select = screen.getByLabelText('排序依据')
    await fireEvent.update(select, 'vote')
    expect(screen.getByText('当前：评分 · 降序')).toBeInTheDocument()
  })

  it('切换排序方向按钮', async () => {
    renderComponent()
    const ascBtn = screen.getByRole('button', { name: '升序' })
    await fireEvent.click(ascBtn)
    expect(ascBtn.classList.contains('sorting-controls__btn--active')).toBeTruthy()
  })
})
