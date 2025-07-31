<script setup lang="ts" generic="T extends BModule">
import { hashableTabRef } from '@bios/utils/vue'
import { BrMarkdownViewer } from '../../../../br-components'
import BModuleInputParamTable from './module-input-param-table.vue'
import BModuleAlgoParamTable from './module-algo-param-table.vue'
import BModuleOutputPortTable from './module-output-port-table.vue'

defineProps<{ record: T }>()
const tabValue = hashableTabRef("intro", "bios-module-detail-active-tab")
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="intro" tab="模块介绍">
      <img v-if="record.poster" :src="record.poster" class="max-h-320px" />
      <BrMarkdownViewer v-if="record.document" :text="record.document" />
      <div v-else>暂无介绍文档</div>
    </n-tab-pane>
    <n-tab-pane name="inputs" tab="输入接口">
      <BModuleInputParamTable :data="record.params" />
    </n-tab-pane>
    <n-tab-pane name="outputs" tab="输出接口">
      <BModuleOutputPortTable :data="record.outputs" />
    </n-tab-pane>
    <n-tab-pane name="params" tab="分析参数">
      <BModuleAlgoParamTable :data="record.params" />
    </n-tab-pane>
  </n-tabs>
</template>
