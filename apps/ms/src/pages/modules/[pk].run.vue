<script setup lang="ts">
import { useRoutePk, useBlockedRetrieveEx } from '@bios/request/use'
import { ModuleRunningPane } from '@bios/ui/models'
import { viewJsonData } from '@bios/utils'
import { moduleApi, serverApi, complexApi } from '@/api'

const MODULE_ID = useRoutePk()
const { data } = useBlockedRetrieveEx({
  page: 'run',
  bcKey: 'MODULE',
  tasks: {
    module: () => moduleApi.retrieve(MODULE_ID),
    treeOptions: () => complexApi.getAvailableVolumeTreeOptions()
  }
})

const getModuleContainerList = (pk: number) => moduleApi.getImageList(pk)

const onSubmit = async (payload: BTaskUpload) => {
  const server = await serverApi.getCachableCurrentServer()
  payload.server_id = server.id

  // 检查调试选项
  if (payload.dev_enabled) {
    const qd = payload.dev_options
    if (qd?.mode === 'print') {
      console.info(payload)
      return
    }
    if (qd?.mode === 'download') {
      viewJsonData(payload, 'download', payload.name + '.json')
      return
    }
  }

  const task = await moduleApi.run(MODULE_ID, payload)
  BIOS.$message.success(`任务提交成功 ${task.name}(${task.id}, ${task.uuid})`)
  if (!payload.dev_enabled) BIOS.open(`/tasks/${task.id}`, 1000)
}
</script>

<template>
  <ModuleRunningPane v-if="data" :module="data.module" :get-module-container-list="getModuleContainerList"
    :tree-options="data.treeOptions" @submit="onSubmit" />
</template>
