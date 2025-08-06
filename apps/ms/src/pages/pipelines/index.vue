<script setup lang="ts">
import { pipelineApi } from '@/api'
import { PipelineListTable } from '@bios/ui/models'

BIOS.navi.list('PIPELINE')
const { data: records } = useRequest(() => BIOS.await(pipelineApi.list))
</script>

<template>
  <PipelineListTable :api="pipelineApi" :records="records" />
</template>
