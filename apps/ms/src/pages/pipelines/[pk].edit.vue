<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { PipelineEditTabs } from '@bios/ui/models'
import { pipelineApi, moduleApi, moduleContainerApi, dataTagApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { data: modules } = useRequest(moduleApi.list)
const { record: pipeline } = useBlockedRetrieve(pipelineApi.retrieve, 'PIPELINE', 'edit')

// 步骤详情中选择执行镜像时需要用到这个api
provide('getModuleContainerList', (moduleId: number) => moduleContainerApi.list({ module: moduleId }))
</script>

<template>
  <PipelineEditTabs v-if="pipeline && modules" :api="pipelineApi" :pipeline="pipeline" :modules="modules"
    :tags="tags ?? []" />
</template>
