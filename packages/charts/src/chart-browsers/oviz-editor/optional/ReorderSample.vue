<template>
  <div>
    <NButton class="w-full" size="small" type="primary" @click="toggle">{{ title }}</NButton>
    <n-modal v-model:show="visible">
      <NCard :title="title" closable @close="toggle" class="w-[80%] min-w-500px"></NCard>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { NButton } from 'naive-ui'
import { ref } from 'vue'

defineProps<{
  title: string
  array: any[]
  needAutoUpdate: boolean
  compact: boolean
  callback: (arr: any[]) => void
}>()

const visible = ref(false)
const toggle = () => (visible.value = !visible.value)
</script>
