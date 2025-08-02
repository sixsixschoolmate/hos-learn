<script setup lang="ts">
import { isNumber, toNumber } from 'lodash'
import { ref } from 'vue';

const props = defineProps<{
  index: number
  text?: string
  /** 启用输入框输入索引排序 */
  orderInput?: boolean
  moveCard: (fromIndex: number, toIndex: number) => void
}>()

// 输入框输入索引排序 //

const orderValue = ref('')
const keydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    let v2 = toNumber(orderValue.value)
    if (isNumber(v2)) {
      if (v2 < 0) v2 = 0
      console.log(v2)
      e.preventDefault()
      e.stopPropagation()
      props.moveCard(props.index, v2)
      orderValue.value = ''
    }
  }
}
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
      <n-input v-if="orderInput" v-model:value="orderValue" size="small" :placeholder="index.toString()"
        style="width: 40px; font-size: 10px;" @keydown="keydown" />
      <slot name="right-toolbox"></slot>
    </div>
  </div>
</template>
