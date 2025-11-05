<script setup lang="ts">
import { getProvidedFor } from '@bios/utils/vue'
import { BrMarkdownViewer } from '@bios/ui-br'
import { ModuleContainerListTable } from '../module-container'
import ReportTemplateListDataTable from '../../bioflow/report/ReportTemplateListDataTable.vue'
import { ModuleAlgoParamTable, ModuleInputParamTable } from './param'
import { ModuleOutputTable } from './output'
import { useLazyData, useDefaultContainerColumn } from './use'

const getProvided = getProvidedFor('ModuleDetailTabs')
const containerApi = getProvided<ApiType<BModuleContainer>>('containerApi')
const getModuleDockerImageList = getProvided<() => Promise<BModuleContainer[]>>('getModuleDockerImageList')
const getModuleReportTemplateList = getProvided<() => Promise<BReportTemplate[]>>('getModuleReportTemplateList')

const props = defineProps<{ record: BModule }>()
const { tabRef, loadedTabs, dockerImageList, reportTemplateList } = useLazyData('detail', {
  getDockerImageList: getModuleDockerImageList,
  getReportTemplateList: getModuleReportTemplateList,
})
const { column: defaultContainerColumn } = useDefaultContainerColumn({
  editable: false,
  module: props.record,
  containersRef: dockerImageList,
})
</script>

<template>
  <n-tabs v-model:value="tabRef" type="line" animated>
    <n-tab-pane name="base" tab="模块介绍">
      <template v-if="loadedTabs.base">
        <img v-if="record.poster" :src="record.poster" class="max-h-320px" />
        <BrMarkdownViewer v-if="record.document" :text="record.document" />
        <div v-else>暂无介绍文档</div>
      </template>
    </n-tab-pane>
    <n-tab-pane name="inputs" tab="输入接口">
      <template v-if="loadedTabs.inputs">
        <ModuleInputParamTable :data="record.params" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="outputs" tab="输出接口">
      <template v-if="loadedTabs.outputs">
        <ModuleOutputTable :data="record.outputs" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="params" tab="分析参数">
      <template v-if="loadedTabs.params">
        <ModuleAlgoParamTable :data="record.params" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="containers" tab="容器镜像">
      <template v-if="loadedTabs.containers">
        <ModuleContainerListTable
          :api="containerApi"
          :records="dockerImageList"
          :module="record"
          :default-container-column="defaultContainerColumn"
        />
      </template>
    </n-tab-pane>
    <n-tab-pane name="reports" tab="报告模板">
      <template v-if="loadedTabs.reports">
        <ReportTemplateListDataTable :data="reportTemplateList ?? []" mode="view" :module="record" />
      </template>
    </n-tab-pane>
  </n-tabs>
</template>
