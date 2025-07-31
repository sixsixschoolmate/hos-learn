<script setup lang="ts" generic="T extends BModule">
import { hashableTabRef } from '@bios/utils/vue'
import { BrMarkdownViewer } from '../../../br-components'
import { ModuleAlgoParamTable, ModuleInputParamTable } from './param'
import { ModuleOutputTable } from './output'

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
      <ModuleInputParamTable :data="record.params" />
    </n-tab-pane>
    <n-tab-pane name="outputs" tab="输出接口">
      <ModuleOutputTable :data="record.outputs" />
    </n-tab-pane>
    <n-tab-pane name="params" tab="分析参数">
      <ModuleAlgoParamTable :data="record.params" />
    </n-tab-pane>
  </n-tabs>
</template>
