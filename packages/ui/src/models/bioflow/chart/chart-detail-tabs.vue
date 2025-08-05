<script setup lang="ts">
import { BrMarkdownViewer } from '@bios/ui-br'
import { hashableTabRef } from '@bios/utils/vue'
import ChartFileKeyTable from './components/chart-file-key-table.vue'
import ChartReferences from './components/chart-references.vue'
import { ChartUnifiedBrowser, type ChartBrowserOptions } from '@bios/charts/chart-browsers'

defineProps<{ record: BChart; api: ApiType<BChart> }>()
const tabValue = hashableTabRef('intro', `bios-chart-detail-active-tab`)

const chartBrowserOptions: ChartBrowserOptions = {
  chartAlign: 'center',
  toolboxPosition: 'inner',
  toolboxOuterOffset: 50,
  jit: true,
  keepSize: false,
  showSettingButton: true,
  showDemoDataSelectionButton: true,
  showDemoDataDownloadButton: true
}
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="intro" tab="可视化介绍" display-directive="show">
      <img v-if="record.poster" :src="record.poster" class="max-h-320px" />
      <BrMarkdownViewer v-if="record.document" :text="record.document" />
      <div v-else>暂无介绍文档</div>
    </n-tab-pane>
    <n-tab-pane name="chart" tab="交互式图表" display-directive="show">
      <ChartUnifiedBrowser :api="api" :chart="record" :browser-options="chartBrowserOptions" />
    </n-tab-pane>
    <n-tab-pane name="inputs" tab="输入接口" display-directive="show">
      <ChartFileKeyTable :data="record.filekeys" />
    </n-tab-pane>
    <n-tab-pane name="references" tab="引用的资源" display-directive="show">
      <ChartReferences :chart="record" />
    </n-tab-pane>
  </n-tabs>
</template>
