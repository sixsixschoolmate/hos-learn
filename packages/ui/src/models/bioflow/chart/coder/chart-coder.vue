<script lang="ts">
const CODER_HEIGHT = 'calc(100vh - 130px)'
</script>

<script setup lang="ts">
import { debounce, pick } from 'lodash'
import { BrCodeEditor } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'
import { computedRef } from '@bios/utils/vue'

interface Props {
  chart: BChart;
}

const props = defineProps<Props>()
// 保存数据之后props.chart会被更新
const chart = computedRef(() => cloneDeep(props.chart))
const viewedChart = computedRef(() => cloneDeep(props.chart))
const updateViewedChart = debounce(() => { viewedChart.value = cloneDeep(chart.value) }, 500)
watch(chart, () => updateViewedChart(), { deep: true })

const getValidatedData = async () => {
  const oldData = pick(props.chart, ['template', 'script', 'editor'])
  const newData = pick(chart.value, ['template', 'script', 'editor'])
  return diffObjects(oldData, newData)
}
defineExpose({ getValidatedData })
</script>

<template>
  <n-split :style="{ height: CODER_HEIGHT }">
    <template #1>
      <n-tabs type="segment" animated class="min-w-350px">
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
      <div class="h-50px"></div>
      <div v-if="viewedChart.demodata.length === 0">请先创建测试数据集</div>
      <div v-else>
        <div>template: {{ viewedChart.template.length }}</div>
        <div>script: {{ viewedChart.script.length }}</div>
        <div>editor: {{ viewedChart.editor.length }}</div>
      </div>
    </template>
  </n-split>
</template>
