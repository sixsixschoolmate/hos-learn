<script setup lang="ts">
import { BrMarkdownViewer } from '@bios/ui-br'
import { hashableLazyLoadingTabRef } from '@bios/utils/vue'
import ChartFileKeyTable from './components/chart-file-key-table.vue'
import ChartReferences from './components/chart-references.vue'
import { DemoChart } from '@bios/charts/chart-browsers'

defineProps<{ record: BChart; api: ApiType<BChart> }>()
const { tabValue, loadedTabs } = hashableLazyLoadingTabRef('base', `bios-chart-detail-active-tab`)

const chartBrowserOptions: ChartOptions = {
  chartAlign: 'center',
  toolboxPosition: 'inner',
  toolboxOuterOffset: 50,
  keepSize: false,
  showSettingButton: true,
  showDemoDataSelectionButton: true,
  showDemoDataDownloadButton: true
}
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="可视化介绍">
      <template v-if="loadedTabs.base">
        <img v-if="record.poster" :src="record.poster" class="max-h-320px" />
        <BrMarkdownViewer v-if="record.document" :text="record.document" />
        <div v-else>暂无介绍文档</div>
      </template>
    </n-tab-pane>
    <n-tab-pane name="chart" tab="交互式图表">
      <template v-if="loadedTabs.chart">
        <DemoChart :chart="record" :options="chartBrowserOptions" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="inputs" tab="输入接口">
      <template v-if="loadedTabs.inputs">
        <ChartFileKeyTable :data="record.filekeys" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="references" tab="引用的资源">
      <template v-if="loadedTabs.references">
        <ChartReferences :chart="record" />
      </template>
    </n-tab-pane>
  </n-tabs>
</template>
