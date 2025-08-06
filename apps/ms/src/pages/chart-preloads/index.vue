<script setup lang="ts">
import { ChartPreloadListTable } from '@bios/ui/models'
import { chartPreloadApi } from '@/api'

BIOS.navi.list('CHART_PRELOAD')
const { data: records } = useRequest(() => BIOS.await(chartPreloadApi.list))
</script>

<template>
    <ChartPreloadListTable :api="chartPreloadApi" :records="records" />
</template>
