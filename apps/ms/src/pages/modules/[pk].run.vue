<script setup lang="ts">
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import { useRoutePk } from '@bios/request/use'
import { ModuleRunningPane, type ModuleRunningData } from '@bios/ui/models'
import { moduleApi, serverApi, volumeApi } from '@/api'

const moduleId = useRoutePk()
const fetchData = async () => {
  BIOS.navi.run('MODULE')
  const [module, server] = await Promise.all([
    moduleApi.retrieve(moduleId),
    serverApi.getCurrentServer(),
  ])
  BIOS.navi.run('MODULE', module)

  const volumes = await serverApi.getAvailableVolumes(server.id)
  const treeOptions = getTreeOptions(volumes)
  return { module, server, volumes, treeOptions }
}

const { data: dataRepo } = useRequest(() => BIOS.await(fetchData))

const getModuleContainerList = (pk: number) => moduleApi.getContainerList(pk)

const getTreeOptions = (volumes: BVolume[]) => {
  const treeOptions: BrFileTreeSelectProps = {
    rootNodes: volumes.map(vol => ({
      name: vol.name, type: "dir",
      ctime: 0, mtime: 0, mod: '',
      path: `${vol.name}:${vol.id}:`,
      $volume: vol, children: []
    })),
    checkedType: 'file',
    getSubTree: async node => volumeApi.tree(node)
  }
  return treeOptions
}

const onSubmit = async (payload: ModuleRunningData) => {
  const graph = await moduleApi.run(dataRepo.value!.module.id, payload)
  BIOS.$message.success(`任务提交成功: ${graph.id} ${graph.name}`)
  if (!payload.dev_enabled) BIOS.open(`/graphs/${graph.id}`, 300)
}
</script>

<template>
  <ModuleRunningPane v-if="dataRepo" :module="dataRepo.module" :server="dataRepo.server"
    :get-module-container-list="getModuleContainerList" :tree-options="dataRepo.treeOptions" @submit="onSubmit" />
</template>
