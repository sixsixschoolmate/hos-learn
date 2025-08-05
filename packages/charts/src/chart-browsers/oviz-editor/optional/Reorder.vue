<template>
  <div>
    <NButton class="w-full" size="small" type="primary" @click="toggle">{{ title }}</NButton>
    <n-modal v-model:show="visible">
      <NCard :title="title" closable @close="toggle" :style="{ width: px(CARD_WIDTH) }">
        <ReorderItem
          v-for="(card, index) in list"
          :id="card.id"
          :key="card.id"
          :text="card.text"
          :index="index"
          :move-card="moveCard"
        />
      </NCard>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { NButton } from 'naive-ui'
import ReorderItem from './ReorderItem.vue'
import { ref } from 'vue'

const CARD_WIDTH = 640
const px = (n: number) => `${n}px`

const props = defineProps<{
  title: string
  array: string[]
  callback: (arr: any[]) => void
  needAutoUpdate?: boolean
  compact?: boolean
}>()

const visible = ref(false)
const toggle = () => (visible.value = !visible.value)

const list = ref(props.array.map((k, i) => ({ id: i, text: k })))

const moveCard = (dragIndex: number, hoverIndex: number) => {
  const item = list.value[dragIndex]
  list.value.splice(dragIndex, 1)
  list.value.splice(hoverIndex, 0, item)
  props.callback(list.value.map(d => d.text))
}
</script>
