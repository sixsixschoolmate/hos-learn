<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ChartInputAdapterEditTabs } from '@bios/ui/models'
import { chartInputAdapterApi, dataTagApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record } = useBlockedRetrieve(chartInputAdapterApi.retrieve, 'CHART_INPUT_ADAPTER', 'edit')
</script>

<template>
  <ChartInputAdapterEditTabs v-if="record" :api="chartInputAdapterApi" :record="record" :tags="tags ?? []" />
</template>
