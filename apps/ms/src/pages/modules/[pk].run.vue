<script setup lang="ts">
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import { useRoutePk } from '@bios/request/use'
import { ModuleRunningPane } from '@bios/ui/models'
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

const { data } = useRequest(() => BIOS.await(fetchData))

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
</script>

<template>
  <ModuleRunningPane v-if="data" :module="data.module" :server="data.server"
    :get-module-container-list="getModuleContainerList" :tree-options="data.treeOptions" />
</template>
