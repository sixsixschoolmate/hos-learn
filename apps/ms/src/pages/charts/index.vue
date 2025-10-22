<script setup lang="ts">
import { chartApi } from '@/api'
import { ChartListTable } from '@bios/ui/models'

BIOS.navi.list('CHART')
const { data } = useRequest(() => BIOS.await(chartApi.list))
</script>

<template>
  <ChartListTable :api="chartApi" :records="data?.rows" />
</template>
