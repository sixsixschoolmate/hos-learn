<script setup lang="ts">
import { useRoutePk, useBlockedRetrieveEx } from '@bios/request/use'
import { pipelineApi, moduleApi, complexApi } from '@/api'
import { PipelineRunningProcess, type PipelineRunningData } from '@bios/ui/models'

// 步骤详情中选择执行镜像时需要用到这个api
provide('getModuleContainerList', (moduleId: number) => moduleApi.getContainerList(moduleId))

const { data } = useBlockedRetrieveEx({
  page: 'run',
  bcKey: 'PIPELINE',
  tasks: {
    pipeline: () => pipelineApi.retrieve(useRoutePk()),
    modules: () => moduleApi.list(),
    treeOptions: () => complexApi.getAvailableVolumeTreeOptions()
  },
})
const onSubmit = (data: PipelineRunningData) => {
  console.log("submit", data)
}
</script>

<template>
  <PipelineRunningProcess v-if="data" :pipeline="data.pipeline" :modules="data.modules"
    :volume-tree-options="data.treeOptions" @submit="onSubmit" />
</template>