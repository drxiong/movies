<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: string
  loading?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'submit'): void
}>()

const canSubmit = computed(() => {
  if (props.disabled) return false
  return props.modelValue.trim().length > 0 && !props.loading
})

function handleSubmit() {
  if (!canSubmit.value) return
  emit('submit')
}
</script>

<template>
  <div class="search-bar" role="search">
    <Input
      :model-value="modelValue"
      placeholder="搜索电影、导演或关键字"
      :disabled="loading"
      size="large"
      @update:modelValue="emit('update:modelValue', $event)"
      @keyup.enter="handleSubmit"
    >
      <template #prepend>
        <span aria-hidden="true">🔍</span>
      </template>
    </Input>

    <Tooltip content="输入关键字后点击搜索" placement="bottom">
      <Button
        type="primary"
        size="large"
        :loading="loading"
        :disabled="!canSubmit"
        @click="handleSubmit"
      >
        搜索
      </Button>
    </Tooltip>
  </div>
</template>

<style scoped lang="less">
.search-bar {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  width: 100%;

  :deep(.ivu-input) {
    font-size: 1rem;
  }
}

@media (max-width: 640px) {
  .search-bar {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
