<script setup lang="ts">
defineProps<{
  index: number
  text?: string
  moveCard: (fromIndex: number, toIndex: number) => void
}>()
</script>

<template>
  <div class="flex justify-between gap-4 mb-2">
    <div class="flex-grow-1">
      <slot>
        <n-tag size="large" w="full" ml="[-1px]" class="cursor-move overflow-hidden">
          {{ text }}
        </n-tag>
      </slot>
    </div>
    <div class="flex-shrink-0 h-28px fx-c gap-2">
      <slot name="left-toolbox"></slot>
      <n-button size="small" text @click="() => moveCard(index, index - 1)">
        <i-ph-arrow-up />
      </n-button>
      <n-button size="small" text @click="() => moveCard(index, index + 1)">
        <i-ph-arrow-down />
      </n-button>
      <slot name="right-toolbox"></slot>
    </div>
  </div>
</template>
