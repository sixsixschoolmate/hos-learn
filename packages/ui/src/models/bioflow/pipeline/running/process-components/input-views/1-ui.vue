<script setup lang="ts">
import RepeatItemCard from './ui-repeat-item-card.vue'
import { K_MERGE, useUiData } from './utils'

defineProps<{ height: number }>()
const { data, emittedDataHash } = useUiData()
const remove = (index: number) => {
  data.value = data.value.filter((_, i) => i !== index)
}
</script>

<template>
  <div :style="{ height: `${height}px` }">
    <RepeatItemCard v-for="(d, i) in data" :key="`${emittedDataHash}-${i}`" v-model:value="data[i]"
      :removable="d.repeat !== K_MERGE && data.length > 2" @remove="remove(i)" />
  </div>
</template>
