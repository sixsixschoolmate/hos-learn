<script setup lang="ts">
import RepeatItemCard from './ui-repeat-item-card.vue'
import { useUiData } from './utils'
import type { FileRow } from './typing'

const props = defineProps<{ value: FileRow[]; height: number }>()
const emit = defineEmits<{ (e: 'update:value', value: FileRow[]): void }>()
const { data: repeatDataList, emittedData, emittedDataHash, loadData } = useUiData(props)
watch(() => props.value, loadData, { deep: true })
watch(emittedDataHash, () => {
  console.log(111, emittedData.value)
  emit('update:value', emittedData.value)
})
</script>

<template>
  <div :style="{ height: `${height}px` }">
    <template v-for="(_, index) in repeatDataList" :key="index">
      <RepeatItemCard v-model:value="repeatDataList[index]" />
    </template>
  </div>
</template>
