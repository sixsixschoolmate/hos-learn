<script setup lang="ts">
import { useRoutePk } from '@bios/request/use'
import { pipelineApi, moduleApi, complexApi } from '@/api'
import { PipelineRunningProcess } from '@bios/ui/models'

// 步骤详情中选择执行镜像时需要用到这个api
provide('getModuleContainerList', (moduleId: number) => moduleApi.getContainerList(moduleId))

const REC_ID = useRoutePk()
const fetchData = async () => {
  BIOS.navi.run('PIPELINE')
  const [pipeline, modules, treeOptions] = await Promise.all([
    pipelineApi.retrieve(REC_ID),
    moduleApi.list(),
    complexApi.getAvailableVolumeTreeOptions()
  ])
  BIOS.navi.run('PIPELINE', pipeline)
  return { pipeline, modules, treeOptions }
}
const { data: dataRepo } = useRequest(() => BIOS.await(fetchData))
</script>

<template>
  <PipelineRunningProcess v-if="dataRepo" :pipeline="dataRepo.pipeline" :modules="dataRepo.modules"
    :volume-tree-options="dataRepo.treeOptions" />
</template>