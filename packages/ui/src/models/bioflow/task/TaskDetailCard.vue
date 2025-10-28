<script setup lang="ts">
import { getRouteQueryParam } from '@bios/utils'
import { RefreshableTaskDigraph } from './task-digraph'

defineProps<{ task: BTask }>()
const intervalStr = getRouteQueryParam('interval')
const interval = intervalStr ? Number(intervalStr) : 10
</script>

<template>
  <div v-if="task" class="h-[calc(100vh-150px)]">
    <RefreshableTaskDigraph ref="el" :task="task" :interval="interval" />
  </div>
</template>
