<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import type { WatchlistItem } from '@/types/movies'

const props = defineProps<{
  items: WatchlistItem[]
}>()

const currentIndex = ref(0)
const isSpinning = ref(false)
const winner = ref<WatchlistItem | null>(null)
let spinTimer: ReturnType<typeof setTimeout> | null = null

const totalItems = computed(() => props.items.length)
const hasItems = computed(() => totalItems.value > 0)
const activeItem = computed(() => props.items[currentIndex.value] ?? null)

function clearSpinTimer() {
  if (spinTimer !== null) {
    clearTimeout(spinTimer)
    spinTimer = null
  }
}

function finishSpin() {
  clearSpinTimer()
  isSpinning.value = false
  winner.value = props.items[currentIndex.value] ?? null
}

function tickSpin(stepsLeft: number, delay: number, acceleration: number) {
  if (!hasItems.value) {
    finishSpin()
    return
  }

  currentIndex.value = (currentIndex.value + 1) % totalItems.value

  if (stepsLeft <= 0) {
    finishSpin()
    return
  }

  const nextDelay = delay + acceleration
  spinTimer = setTimeout(() => tickSpin(stepsLeft - 1, nextDelay, acceleration + 2), delay)
}

function startSpin() {
  if (!hasItems.value || isSpinning.value) {
    return
  }
  clearSpinTimer()
  winner.value = null
  isSpinning.value = true

  const baseSteps = Math.max(12, totalItems.value * 2)
  const randomBonus = Math.floor(Math.random() * 8)
  const totalSteps = baseSteps + randomBonus

  tickSpin(totalSteps, 40, 12)
}

watch(
  () => props.items,
  newItems => {
    const length = newItems.length
    if (length === 0) {
      clearSpinTimer()
      isSpinning.value = false
      currentIndex.value = 0
      winner.value = null
      return
    }

    currentIndex.value = currentIndex.value % length

    if (winner.value) {
      const matched = newItems.find(item => item.movie.id === winner.value?.movie.id) ?? null
      winner.value = matched
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  clearSpinTimer()
})
</script>

<template>
  <section class="lottery" aria-live="polite">
    <header class="lottery__header">
      <div>
        <p class="lottery__eyebrow">Watch Lottery</p>
        <h2>今晚看哪部？</h2>
        <p class="lottery__subtitle">
          帮你从待看清单中随机挑出一部影片，交给命运来决定。
        </p>
      </div>
      <Button
        type="primary"
        size="large"
        class="lottery__button"
        :disabled="!hasItems || isSpinning"
        @click="startSpin"
      >
        {{ isSpinning ? '抽选中…' : '开始抽选' }}
      </Button>
    </header>

    <div class="lottery__machine" :class="{ 'is-spinning': isSpinning }">
      <Transition name="lottery-slide" mode="out-in">
        <article
          v-if="activeItem"
          :key="activeItem.movie.id"
          class="lottery-card"
        >
          <div class="lottery-card__poster">
            <img
              v-if="activeItem.movie.posterPath"
              :src="`https://image.tmdb.org/t/p/w342${activeItem.movie.posterPath}`"
              :alt="`${activeItem.movie.title} 海报`"
            >
            <div v-else class="lottery-card__placeholder" aria-hidden="true">No Poster</div>
          </div>
          <div class="lottery-card__detail">
            <h3>{{ activeItem.movie.title }}</h3>
            <p>
              {{ activeItem.movie.releaseDate ? activeItem.movie.releaseDate.slice(0, 4) : '未知年份' }}
              · 评分 {{ activeItem.movie.voteAverage }}
            </p>
            <p class="lottery-card__overview">
              {{ activeItem.movie.overviewSnippet }}
            </p>
          </div>
        </article>
        <div v-else key="empty" class="lottery-card lottery-card--empty">
          待看清单为空，先收藏几部影片再来抽奖吧。
        </div>
      </Transition>
    </div>

    <div v-if="winner" class="lottery__result">
      <p>🎬 抽中了：</p>
      <RouterLink
        :to="{ name: 'movie-detail', params: { id: winner.movie.id } }"
        class="lottery__result-link"
      >
        {{ winner.movie.title }}
      </RouterLink>
      <span class="lottery__result-meta">
        {{ winner.movie.releaseDate ? winner.movie.releaseDate.slice(0, 4) : '未知年份' }} ·
        评分 {{ winner.movie.voteAverage }}
      </span>
    </div>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.lottery {
  padding: 1.5rem;
  border-radius: 16px;
  background: linear-gradient(140deg, rgba(21, 224, 255, 0.08), rgba(255, 56, 92, 0.08));
  border: 1px solid rgba(255, 255, 255, 0.04);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.lottery__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;

  h2 {
    margin: 0.25rem 0;
    font-size: 1.8rem;
  }
}

.lottery__eyebrow {
  margin: 0;
  font-size: 0.85rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-secondary);
}

.lottery__subtitle {
  margin: 0;
  color: var(--color-text-muted);
}

.lottery__button {
  flex-shrink: 0;
}

.lottery__machine {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  padding: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.05);
  background: rgba(4, 6, 13, 0.7);
  min-height: 220px;
  transition: box-shadow 0.3s ease, border-color 0.3s ease;

  &.is-spinning {
    box-shadow: 0 0 30px rgba(21, 224, 255, 0.35);
    border-color: rgba(21, 224, 255, 0.5);
  }
}

.lottery-card {
  display: flex;
  gap: 1rem;
  align-items: stretch;
}

.lottery-card__poster {
  width: 120px;
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);

  img {
    display: block;
    width: 100%;
  }
}

.lottery-card__placeholder {
  width: 100%;
  height: 180px;
  display: grid;
  place-items: center;
  background: var(--color-panel-muted);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.lottery-card--empty {
  min-height: 180px;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  text-align: center;
}

.lottery-card__detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  h3 {
    margin: 0;
    font-size: 1.4rem;
  }

  p {
    margin: 0;
    color: var(--color-text-muted);
  }
}

.lottery-card__overview {
  color: var(--color-text);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.lottery__result {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 1.1rem;
  flex-wrap: wrap;

  p {
    margin: 0;
    color: var(--color-text-muted);
  }
}

.lottery__result-link {
  font-weight: 600;
  color: var(--color-primary);
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.lottery__result-meta {
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.lottery-slide-enter-active,
.lottery-slide-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.lottery-slide-enter-from {
  opacity: 0;
  transform: translateY(20px) rotateX(15deg);
}

.lottery-slide-leave-to {
  opacity: 0;
  transform: translateY(-20px) rotateX(-10deg);
}

@media (max-width: 768px) {
  .lottery {
    padding: 1rem;
  }

  .lottery__header {
    flex-direction: column;
    align-items: flex-start;
  }

  .lottery-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .lottery-card__detail {
    align-items: center;
  }
}
</style>
