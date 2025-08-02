<script setup lang="ts">
import { BrMarkdownViewer } from '../../../br-components'
import { ModuleContainerListTable } from '../module-container'
import { ModuleAlgoParamTable, ModuleInputParamTable } from './param'
import { ModuleOutputTable } from './output'
import { useContainerLazyLoading, useDefaultContainerColumn } from './use'

type M = BModule
interface Props {
  record: M;
  containerApi: ApiType<BModuleContainer>;
  getContainerList: () => Promise<BModuleContainer[]>;
}
const props = defineProps<Props>()
const { tabValue, containers } = useContainerLazyLoading('detail', 'containers', props.getContainerList)
const { column: defaultContainerColumn } = useDefaultContainerColumn({
  editable: false,
  module: props.record,
  containersRef: containers,
})
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="intro" tab="模块介绍">
      <img v-if="record.poster" :src="record.poster" class="max-h-320px" />
      <BrMarkdownViewer v-if="record.document" :text="record.document" />
      <div v-else>暂无介绍文档</div>
    </n-tab-pane>
    <n-tab-pane name="inputs" tab="输入接口">
      <ModuleInputParamTable :data="record.params" />
    </n-tab-pane>
    <n-tab-pane name="outputs" tab="输出接口">
      <ModuleOutputTable :data="record.outputs" />
    </n-tab-pane>
    <n-tab-pane name="params" tab="分析参数">
      <ModuleAlgoParamTable :data="record.params" />
    </n-tab-pane>
    <n-tab-pane name="containers" tab="容器镜像">
      <ModuleContainerListTable :api="containerApi" :records="containers" :module="record"
        :default-container-column="defaultContainerColumn" />
    </n-tab-pane>
  </n-tabs>
</template>
