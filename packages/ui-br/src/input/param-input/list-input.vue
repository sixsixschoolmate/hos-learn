<script setup lang="ts">
import { ref, watch } from 'vue'
import { NSelect } from 'naive-ui'
import { debounce, isNil } from 'lodash'
import { BrSugguestiveInput } from '../../text-editor'

const props = defineProps<{
  value: string[]
}>()

const emit = defineEmits(['update:value'])

const items = ref(isNil(props.value) ? [] : props.value)
const onItemsChanged = debounce((v: string[]) => {
  const result: string[] = []
  v.forEach(item => {
    result.push(...item.split(' ').filter(v => v !== ''))
  })
  items.value = result
  emit('update:value', items.value)
}, 200)
watch(items, v => (items.value = v), { deep: true })
</script>

<template>
  <BrSugguestiveInput note="多个值之间用空格分割，按下回车键确认">
    <n-select :value="items" :show="false" filterable tag multiple clearable placeholder="多个值之间用空格分割，按下回车键确认"
      @update:value="onItemsChanged" />
  </BrSugguestiveInput>
</template>
