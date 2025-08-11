<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { PipelineEditTabs } from '@bios/ui/models'
import { pipelineApi, moduleApi, dataTagApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { data: modules } = useRequest(moduleApi.list)
const { record } = useBlockedRetrieve(pipelineApi.retrieve, 'PIPELINE', 'edit')

// 步骤详情中选择执行镜像时需要用到这个api
provide('getModuleContainerList', (moduleId: number) => moduleApi.getContainerList(moduleId))
</script>

<template>
  <PipelineEditTabs v-if="record && modules" :api="pipelineApi" :pipeline="record" :modules="modules"
    :tags="tags ?? []" />
</template>
