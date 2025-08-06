<script setup lang="ts">
import { ChartComponentListTable } from '@bios/ui/models'
import { chartComponentApi } from '@/api'

BIOS.navi.list('CHART_COMPONENT')
const { data: records } = useRequest(() => BIOS.await(chartComponentApi.list))
</script>

<template>
  <ChartComponentListTable :api="chartComponentApi" :records="records" />
</template>
