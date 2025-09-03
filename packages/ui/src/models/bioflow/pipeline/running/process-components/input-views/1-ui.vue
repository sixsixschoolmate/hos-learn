<script setup lang="ts">
import RepeatItemCard from './ui-repeat-item-card.vue'
import { K_MERGE, useUiData } from './utils'

defineProps<{ height: number }>()
const { data, emittedDataHash, removable, remove, loadData } = useUiData()

defineExpose({ reset: loadData })
</script>

<template>
  <div :style="{ height: `${height}px` }">
    <RepeatItemCard v-for="(d, i) in data" :key="`${emittedDataHash}-${i}`" v-model:value="data[i]"
      :removable="removable && d.repeat !== K_MERGE" @remove="remove(i)" />
  </div>
</template>
