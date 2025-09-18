<script setup lang="ts">
import { viewJsonData } from '@bios/utils'
import { useRoutePk, useBlockedRetrieveEx } from '@bios/request/use'
import { pipelineApi, moduleApi, moduleContainerApi, complexApi } from '@/api'
import { PipelineRunningProcess } from '@bios/ui/models'

// 步骤详情中选择执行镜像时需要用到这个api
provide('getModuleContainerList', (moduleId: number) => moduleContainerApi.list({ module: moduleId }))

const { data } = useBlockedRetrieveEx({
  page: 'run',
  bcKey: 'PIPELINE',
  tasks: {
    pipeline: () => pipelineApi.retrieve(useRoutePk()),
    modules: () => moduleApi.list(),
    treeOptions: () => complexApi.getAvailableVolumeTreeOptions()
  },
})
const onSubmit = (payload: BTaskUpload) => {
  if (payload.dev_enabled) {
    const dd = payload.dev_options!
    if (dd.mode === "download") {
      viewJsonData(payload, 'download', payload.name + '.json')
      return
    }
    if (dd.mode === "print") {
      console.info(payload)
      return
    }
  }
  console.log("submit", payload)
}
</script>

<template>
  <PipelineRunningProcess v-if="data" :pipeline="data.pipeline" :modules="data.modules"
    :volume-tree-options="data.treeOptions" @submit="onSubmit" />
</template>