<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { PipelineEditTabs } from '@bios/ui/models'
import { pipelineApi, dataTagApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record } = useBlockedRetrieve(pipelineApi.retrieve, 'PIPELINE', 'edit')
</script>

<template>
  <PipelineEditTabs v-if="record" :api="pipelineApi" :record="record" :tags="tags ?? []" />
</template>
