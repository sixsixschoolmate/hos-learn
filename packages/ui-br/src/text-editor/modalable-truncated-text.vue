<script setup lang="ts">
// 通过弹出框查看缩略文本 (BrShortenedTextByModal)
import { ref } from 'vue'
import { NButton, NModal, NCard } from 'naive-ui'
import { BrTooltip } from '../tooltip'

const props = defineProps<{ content?: string; size: number }>()
const short = props.content ? (props.content.length <= props.size ? props.content : props.content.slice(0, props.size) + '...') : null
const show = ref(false)
const click = (e: Event) => {
  e.stopPropagation()
  show.value = true
}
</script>

<template>
  <div v-if="content">
    <BrTooltip content="点击查看详情">
      <n-button text @click="click">
        <slot name="short">
          {{ short }}
        </slot>
      </n-button>
    </BrTooltip>
    <n-modal v-model:show="show">
      <n-card class="w-[80%] max-h-[98%]">
        <slot :value="content">
          {{ content }}
        </slot>
      </n-card>
    </n-modal>
  </div>
</template>
