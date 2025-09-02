<script setup lang="ts">
import RepeatItemCard from './ui-repeat-item-card.vue'
import { useUiData } from './utils'

defineProps<{ height: number }>()
const { data, emittedDataHash } = useUiData()
</script>

<template>
  <div :style="{ height: `${height}px` }">
    <RepeatItemCard v-for="(_, i) in data" :key="`${emittedDataHash}-${i}`" v-model:value="data[i]" />
  </div>
</template>
