<script setup lang="ts">
import { computed } from 'vue'
import { useSorting } from '@/composables/useSorting'
import { useTelemetry } from '@/composables/useTelemetry'
import type { SortDirection, SortField } from '@/types/search'

const props = withDefaults(
  defineProps<{
    target: 'search' | 'watchlist'
    fields: Array<{ field: SortField; label: string }>
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)

const { preference, setField, setDirection } = useSorting(props.target)
const telemetry = useTelemetry()

const availableFields = computed(() => props.fields)
const activeFieldLabel = computed(
  () => availableFields.value.find(option => option.field === preference.value.field)?.label ?? '排序',
)
const directionLabel = computed(() => (preference.value.direction === 'asc' ? '升序' : '降序'))

function emitTelemetry() {
  telemetry.emit({
    name: 'sort_changed',
    payload: {
      target: props.target,
      field: preference.value.field,
      direction: preference.value.direction,
    },
  })
}

function handleFieldChange(event: Event) {
  const target = event.target as HTMLSelectElement
  const nextField = target.value as SortField
  if (nextField === preference.value.field) {
    return
  }
  setField(nextField)
  emitTelemetry()
}

function handleDirectionChange(direction: SortDirection) {
  if (direction === preference.value.direction) {
    return
  }
  setDirection(direction)
  emitTelemetry()
}
</script>

<template>
  <section class="sorting-controls" :aria-disabled="disabled">
    <label class="sorting-controls__field">
      <span class="sorting-controls__label">排序依据</span>
      <select
        class="sorting-controls__select"
        :value="preference.field"
        :disabled="disabled"
        @change="handleFieldChange"
      >
        <option v-for="option in availableFields" :key="option.field" :value="option.field">
          {{ option.label }}
        </option>
      </select>
    </label>

    <div class="sorting-controls__directions" role="group" aria-label="排序方向">
      <button
        type="button"
        class="sorting-controls__btn"
        :class="{ 'sorting-controls__btn--active': preference.direction === 'asc' }"
        :disabled="disabled"
        @click="handleDirectionChange('asc')"
      >
        升序
      </button>
      <button
        type="button"
        class="sorting-controls__btn"
        :class="{ 'sorting-controls__btn--active': preference.direction === 'desc' }"
        :disabled="disabled"
        @click="handleDirectionChange('desc')"
      >
        降序
      </button>
    </div>

    <p class="sorting-controls__status" aria-live="polite">
      当前：{{ activeFieldLabel }} · {{ directionLabel }}
    </p>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.sorting-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-panel-muted);
  margin-bottom: 1rem;
}

.sorting-controls__field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sorting-controls__label {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  white-space: nowrap;
}

.sorting-controls__select {
  min-width: 180px;
  padding: 0.45rem 0.75rem;
  border-radius: 6px;
  border: 1px solid var(--color-panel-muted);
  background: var(--color-panel);
  color: var(--color-text);
}

.sorting-controls__directions {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--color-panel-muted);
  border-radius: 999px;
  overflow: hidden;
  height: 2.25rem;
}

.sorting-controls__btn {
  border: none;
  background: transparent;
  padding: 0 1rem;
  cursor: pointer;
  color: var(--color-text-muted);
  font-size: 0.9rem;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.sorting-controls__btn--active {
  background: var(--color-primary);
  color: #fff;
}

.sorting-controls__status {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}
</style>
