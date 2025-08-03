<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ChartEditTabs } from '@bios/ui/models'
import { chartApi, dataTagApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record } = useBlockedRetrieve(chartApi.retrieve, 'CHART', 'edit')
</script>

<template>
  <ChartEditTabs v-if="record" :record="record" :tags="tags ?? []" :api="chartApi" />
</template>
