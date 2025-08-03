<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModelDetailFrame, ChartDetailTabs } from '@bios/ui/models'
import { chartApi } from '@/api'

const operationKeys = ['poster', 'edit', 'export', 'destroy']
const { record } = useBlockedRetrieve(chartApi.retrieve, 'CHART', 'detail')
BIOS.navi.detail('CHART')
watchOnce(record, r => BIOS.navi.detail('CHART', r))
</script>

<template>
  <ModelDetailFrame bc-key='CHART' v-model:record="record" :operation-keys="operationKeys" :api="chartApi">
    <ChartDetailTabs v-if="record" :record="record" :api="chartApi" />
  </ModelDetailFrame>
</template>
