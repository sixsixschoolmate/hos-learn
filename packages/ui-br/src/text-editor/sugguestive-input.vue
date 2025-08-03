<script setup lang="ts">
// 在输入组件的下方加一条提示语句 BrNotedInput
import { BrTooltip } from '../tooltip'

defineProps<{ note?: string; noteTooltip?: string }>()
</script>

<template>
  <div class="flex flex-col w-full" style="flex-direction: column;">
    <slot></slot>
    <BrTooltip :content="noteTooltip">
      <span class="text-12px mt-2 text-gray-500">提示：<slot name="note">{{ note }}</slot></span>
    </BrTooltip>
  </div>
</template>
