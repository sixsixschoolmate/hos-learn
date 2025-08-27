<script setup lang="ts">
import { useRoutePk } from '@bios/request/use'
import { ModuleRunningPane } from '@bios/ui/models'
import { moduleApi, serverApi } from '@/api'

const moduleId = useRoutePk()
const fetchData = async () => {
  BIOS.navi.run('MODULE')
  const [module, server] = await Promise.all([
    moduleApi.retrieve(moduleId),
    serverApi.getCurrentServer(),
  ])
  BIOS.navi.run('MODULE', module)
  return { module, server }
}

const { data } = useRequest(() => BIOS.await(fetchData))

const getModuleContainerList = (pk: number) => moduleApi.getContainerList(pk)
</script>

<template>
  <ModuleRunningPane v-if="data" :module="data.module" :server="data.server"
    :get-module-container-list="getModuleContainerList" />
</template>
