<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { pipelineApi, moduleApi } from '@/api'
import { PipelineRunningProcess } from '@bios/ui/models'

const { record: pipeline } = useBlockedRetrieve(pipelineApi.retrieve, 'PIPELINE', 'run')
const { data: modules } = useRequest(moduleApi.list)
// 步骤详情中选择执行镜像时需要用到这个api
provide('getModuleContainerList', (moduleId: number) => moduleApi.getContainerList(moduleId))
</script>

<template>
  <PipelineRunningProcess v-if="pipeline && modules" :pipeline="pipeline" :modules="modules" />
</template>