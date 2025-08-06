<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ChartComponentEditTabs } from '@bios/ui/models'
import { chartComponentApi, dataTagApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record } = useBlockedRetrieve(chartComponentApi.retrieve, 'CHART_COMPONENT', 'edit')
</script>

<template>
  <ChartComponentEditTabs v-if="record" :api="chartComponentApi" :record="record" :tags="tags ?? []" />
</template>
