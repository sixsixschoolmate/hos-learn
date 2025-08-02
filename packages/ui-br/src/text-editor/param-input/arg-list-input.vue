<script setup lang="ts">
import { ref, watch } from 'vue'
import { debounce } from 'lodash'
import { BrMovableListForm } from '../../movable-list'
import { splitArglist, mergeArglist, isNil, getColumns } from './utils'

const props = withDefaults(
  defineProps<{
    value: string | null | undefined
    disableName?: boolean
    disableHeader?: boolean
  }>(),
  {
    disableName: false,
    disableHeader: false,
  }
)
const emit = defineEmits(['update:value', 'update-value'])

const items = ref(isNil(props.value) ? [] : splitArglist(props.value))
const onItemsChanged = debounce(() => {
  const data = mergeArglist(items.value)
  emit('update:value', data)
  emit('update-value', data)
}, 200)
watch(items, onItemsChanged, { deep: true })

const columns = getColumns(!props.disableName)
</script>

<template>
  <BrMovableListForm v-model:items="items" :columns="columns" :header="!disableHeader" />
</template>
