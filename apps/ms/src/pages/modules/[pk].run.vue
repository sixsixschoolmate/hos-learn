<script setup lang="ts">
import { useRoutePk, useBlockedRetrieveEx } from '@bios/request/use'
import { ModuleRunningPane } from '@bios/ui/models'
import { viewJsonData } from '@bios/utils'
import { moduleApi, moduleContainerApi, complexApi } from '@/api'

const { data } = useBlockedRetrieveEx({
  page: 'run',
  bcKey: 'MODULE',
  tasks: {
    module: () => moduleApi.retrieve(useRoutePk()),
    treeOptions: () => complexApi.getAvailableVolumeTreeOptions()
  }
})

const getModuleContainerList = (pk: number) => moduleContainerApi.list({ module: pk })

const onSubmit = async (payload: BTaskUpload) => {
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

  console.log(payload)
  // const task = await moduleApi.run(data.value!.module.id, payload)
  // BIOS.$message.success(`任务提交成功: ${task.id} ${task.name}`)
  // if (!payload.dev_enabled) BIOS.open(`/tasks/${task.id}`, 300)
}
</script>

<template>
  <ModuleRunningPane v-if="data" :module="data.module" :get-module-container-list="getModuleContainerList"
    :tree-options="data.treeOptions" @submit="onSubmit" />
</template>
