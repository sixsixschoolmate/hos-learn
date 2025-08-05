<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ChartPreloadEditTabs } from '@bios/ui/models'
import { chartPreloadApi, dataTagApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record } = useBlockedRetrieve(chartPreloadApi.retrieve, 'CHART_PRELOAD', 'edit')
</script>

<template>
    <ChartPreloadEditTabs v-if="record" :api="chartPreloadApi" :record="record" :tags="tags ?? []" />
</template>
