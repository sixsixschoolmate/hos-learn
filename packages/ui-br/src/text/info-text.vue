<script setup lang="ts">
import { NText, type TooltipProps } from 'naive-ui'
import { BrTooltip } from '../tooltip'

interface Props {
  text?: string
  tooltip?: string
  nprops?: TooltipProps
}
defineProps<Props>()
</script>

<template>
  <BrTooltip :content="tooltip" :nprops="nprops">
    <n-text class="cursor-help">
      <slot>
        <span>{{ text }}</span>
      </slot>
    </n-text>
  </BrTooltip>
</template>
