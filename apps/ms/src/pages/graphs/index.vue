<script setup lang="ts">
import { graphApi } from '@/api'
import { GraphListTable } from '@bios/ui/models'

BIOS.navi.list('GRAPH')
const { data: records } = useRequest(() => BIOS.await(graphApi.list))
</script>

<template>
  <GraphListTable v-if="records" :api="graphApi" :records="records" />
</template>
