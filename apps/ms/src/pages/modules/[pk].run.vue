<script setup lang="ts">
import { useRoutePk, useBlockedRetrieveEx } from '@bios/request/use'
import { ModuleRunningPane, type ModuleRunningData } from '@bios/ui/models'
import { moduleApi, complexApi } from '@/api'

const { data } = useBlockedRetrieveEx({
  page: 'run',
  bcKey: 'MODULE',
  tasks: {
    module: () => moduleApi.retrieve(useRoutePk()),
    treeOptions: () => complexApi.getAvailableVolumeTreeOptions()
  }
})

const getModuleContainerList = (pk: number) => moduleApi.getContainerList(pk)

const onSubmit = async (payload: ModuleRunningData) => {
  const graph = await moduleApi.run(data.value!.module.id, payload)
  BIOS.$message.success(`任务提交成功: ${graph.id} ${graph.name}`)
  if (!payload.dev_enabled) BIOS.open(`/graphs/${graph.id}`, 300)
}
</script>

<template>
  <ModuleRunningPane v-if="data" :module="data.module" :get-module-container-list="getModuleContainerList"
    :tree-options="data.treeOptions" @submit="onSubmit" />
</template>
