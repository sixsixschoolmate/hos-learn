<script setup lang="ts">
import { chartPreloadApi } from '@/api'
import { ChartPreloadListTable } from '@bios/ui/models'

BIOS.navi.list('CHART_PRELOAD')
const { data: records } = useRequest(() => BIOS.await(chartPreloadApi.list))
</script>

<template>
    <ChartPreloadListTable :api="chartPreloadApi" :records="records" />
</template>
