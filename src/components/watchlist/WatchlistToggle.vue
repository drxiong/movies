<script setup lang="ts">
import { computed } from 'vue'
import { Modal } from 'view-ui-plus'
import type { MovieDetail, MovieSummary, WatchlistSource } from '@/types/movies'
import { useWatchlistStore } from '@/store/watchlistStore'

const props = withDefaults(
  defineProps<{
    movie: MovieSummary | MovieDetail
    source?: WatchlistSource
    size?: 'default' | 'small'
  }>(),
  {
    source: 'search',
    size: 'default',
  },
)

const watchlistStore = useWatchlistStore()
const isActive = computed(() => watchlistStore.isInWatchlist(props.movie.id))
const label = computed(() => (isActive.value ? '已在待看' : '加入待看'))

function handleToggle() {
  if (isActive.value) {
    Modal.confirm({
      title: '移出待看清单？',
      content: `确认将《${props.movie.title}》移出待看清单吗？`,
      onOk: () => {
        watchlistStore.remove(props.movie.id, props.source)
      },
    })
    return
  }
  watchlistStore.add(props.movie, props.source)
}
</script>

<template>
  <Button
    :type="isActive ? 'success' : 'default'"
    :size="size"
    class="watchlist-toggle"
    :class="{ 'watchlist-toggle--active': isActive }"
    @click.stop.prevent="handleToggle"
  >
    <span class="watchlist-toggle__icon" aria-hidden="true">
      {{ isActive ? '✓' : '+' }}
    </span>
    <span class="watchlist-toggle__label">{{ label }}</span>
  </Button>
</template>

<style scoped lang="less">
.watchlist-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;

  &--active {
    color: #fff;
  }
}

.watchlist-toggle__icon {
  font-weight: 600;
}

.watchlist-toggle__label {
  font-size: 0.85rem;
}
</style>
