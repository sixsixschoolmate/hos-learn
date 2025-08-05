<script lang="ts">
const CODER_HEIGHT = 'calc(100vh - 180px)'
</script>

<script setup lang="ts">
import { debounce, pick } from 'lodash'
import { BrCodeEditor } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'
import { ChartUnifiedBrowser } from '@bios/charts/chart-browsers'

interface Props {
  api: ApiType<BChart>;
  chart: BChart;
}

const props = defineProps<Props>()
const origin = cloneDeep(props.chart)
const { chart } = toRefs(props)

const ovizer = ref()
// const render = () => ovizer.value && ovizer.value.renderAsyc()
const render = debounce(() => ovizer.value && ovizer.value.renderAsyc(), 100)
watch(chart, render, { deep: true })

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

const getValidatedData = async () => {
  const oldData = pick(origin, ['template', 'script', 'editor'])
  const newData = pick(chart.value, ['template', 'script', 'editor'])
  return diffObjects(oldData, newData)
}
defineExpose({ getValidatedData })
</script>

<template>
  <n-split :style="{ minHeight: CODER_HEIGHT }">
    <template #1>
      <n-tabs type="segment" animated size="small" class="min-w-350px">
        <n-tab-pane name="template" tab="图形构造模板" display-directive="show">
          <BrCodeEditor v-model:value="chart.template" language="bvt" :height="CODER_HEIGHT" />
        </n-tab-pane>
        <n-tab-pane name="data-loader" tab="图形数据加载器" display-directive="show">
          <BrCodeEditor v-model:value="chart.script" language="javascript" :height="CODER_HEIGHT" />
        </n-tab-pane>
        <n-tab-pane name="interactions" tab="图形交互式菜单" display-directive="show">
          <BrCodeEditor v-model:value="chart.editor" language="javascript" :height="CODER_HEIGHT" />
        </n-tab-pane>
      </n-tabs>
    </template>
    <template #2>
      <div v-if="chart.demodata.length === 0">请先创建测试数据集</div>
      <div v-else>
        <ChartUnifiedBrowser ref="ovizer" :api="api" :chart="chart" :browser-options="chartBrowserOptions" />
      </div>
    </template>
  </n-split>
</template>
