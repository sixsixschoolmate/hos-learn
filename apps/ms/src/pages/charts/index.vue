<script setup lang="ts">
import { chartApi } from '@/api'
import { ChartListTable } from '@bios/ui/models'

BIOS.navi.list('charts')
const { data: records } = useRequest(() => BIOS.await(chartApi.list))
</script>

<template>
    <ChartListTable :api="chartApi" :records="records" />
</template>
