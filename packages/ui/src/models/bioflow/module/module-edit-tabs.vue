<script setup lang="ts" generic="T extends BModule">
import { hashableTabRef } from '@bios/utils/vue'
import { dataTagApi } from '@/api'
import { ModuleBaseEditor } from './module-editor'
import { ModuleParamEditor } from './param-editor'
import { ModuleOutputEditor } from './output-editor'

// const props = 
defineProps<{ record?: T }>()
const tabValue = hashableTabRef("intro", "bios-module-edit-active-tab")

const { data: tags } = useRequest(dataTagApi.list)
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <ModuleBaseEditor :record="record" :tag-options="tags ?? []" />
    </n-tab-pane>
    <n-tab-pane name="params" tab="参数管理" display-directive="show">
      <ModuleParamEditor v-if="record" v-model:value="record.params" />
    </n-tab-pane>
    <n-tab-pane name="outputs" tab="输出接口管理" display-directive="show">
      <n-text>声明模块的输出结果的路径，此接口定义用于自动绑定可视化图表和流程定义中上下游步骤之间的数据传递。</n-text>
      <ModuleOutputEditor v-if="record" v-model:value="record.outputs" class="mt-4 " />
    </n-tab-pane>
    <n-tab-pane name="images" tab="镜像管理" display-directive="show">
    </n-tab-pane>
    <n-tab-pane name="other" tab="其他设置" display-directive="show">
    </n-tab-pane>
  </n-tabs>
</template>
