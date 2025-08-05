<script lang="ts">
const CODER_HEIGHT = 'calc(100vh - 180px)'
</script>

<script setup lang="ts">
import { BrCodeEditor, BrTooltip, BrEasyPopConfirm } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'
import { convertSVGToBlob } from '@bios/utils/dom'
import { OvizDemoChart } from '@bios/charts/chart-browsers'

const props = defineProps<{ chart: BChart; api: ApiType<BChart> }>()
const origin = cloneDeep(props.chart)
const { chart } = toRefs(props)

const el = ref()
const jit = useLocalStorage('bios-chart-edit-jit', true)
const render = debounce(() => { if (el.value) el.value.renderAsyc() }, 400)
watch([
  () => chart.value.template,
  () => chart.value.script,
  () => chart.value.editor,
], () => {
  if (jit.value) render()
}, { deep: true })
watch(jit, v => { if (v) render() })

const chartOptions: ChartOptions = {
  chartAlign: 'center',
  toolboxPosition: 'inner',
  toolboxOuterOffset: 50,
  keepSize: false,
  showSettingButton: true,
  showDemoDataSelectionButton: true,
  showDemoDataDownloadButton: true
}

const setAsPoster = async () => {
  if (!el.value) return
  const box = document.getElementById(el.value.getOvid())
  const svg = box!.firstChild! as SVGElement
  const blob = await convertSVGToBlob(svg, { backgroundColor: '#fff' })
  const file = new File([blob], `${chart.value.uuid}.png`, { type: 'image/png' })
  const res = await BIOS.await(() => props.api.uploadPoster(chart.value.id, file))
  chart.value.poster = res.path
  BIOS.$message.success("海报设置成功")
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
      <OvizDemoChart v-else ref="el" :chart="chart" :options="chartOptions">
        <template #left-toolbox>
          <span class="text-20px text-gray select-none">|</span>
          <BrTooltip content="自动运行">
            <n-switch v-model:value="jit" size="large" />
          </BrTooltip>
          <n-button v-if="!jit" @click="render">
            <i-ic-outline-refresh class="text-1rem mr-1" />
            <span>点击运行</span>
          </n-button>
        </template>
        <template #right-toolbox>
          <BrEasyPopConfirm tip="确认将当前图表设为海报吗？" @confirm="setAsPoster">
            <n-button>
              <i-ic-outline-image class="text-1rem mr-1" />
              设为海报
            </n-button>
          </BrEasyPopConfirm>
        </template>
      </OvizDemoChart>
    </template>
  </n-split>
</template>
