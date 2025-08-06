<script setup lang="ts">
import { ChartInputAdapterListTable } from '@bios/ui/models'
import { chartInputAdapterApi } from '@/api'

BIOS.navi.list('CHART_INPUT_ADAPTER')
const { data: records } = useRequest(() => BIOS.await(chartInputAdapterApi.list))
</script>

<template>
  <ChartInputAdapterListTable :api="chartInputAdapterApi" :records="records" />
</template>
