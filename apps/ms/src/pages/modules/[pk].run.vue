<script setup lang="ts">
import { useRoutePk } from '@bios/request/use'
import { ModuleRunningPane, type ModuleRunningData } from '@bios/ui/models'
import { moduleApi, complexApi } from '@/api'

const moduleId = useRoutePk()
const fetchData = async () => {
  BIOS.navi.run('MODULE')
  const [module, treeOptions] = await Promise.all([
    moduleApi.retrieve(moduleId),
    complexApi.getAvailableVolumeTreeOptions()
  ])
  BIOS.navi.run('MODULE', module)
  return { module, treeOptions }
}
const { data: dataRepo } = useRequest(() => BIOS.await(fetchData))

const getModuleContainerList = (pk: number) => moduleApi.getContainerList(pk)

const onSubmit = async (payload: ModuleRunningData) => {
  const graph = await moduleApi.run(dataRepo.value!.module.id, payload)
  BIOS.$message.success(`任务提交成功: ${graph.id} ${graph.name}`)
  if (!payload.dev_enabled) BIOS.open(`/graphs/${graph.id}`, 300)
}
</script>

<template>
  <ModuleRunningPane v-if="dataRepo" :module="dataRepo.module" :get-module-container-list="getModuleContainerList"
    :tree-options="dataRepo.treeOptions" @submit="onSubmit" />
</template>
