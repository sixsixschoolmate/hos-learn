<script lang="ts">
type ChartComponentCommon = {
  renderAsyc: () => Promise<void>;
  setSize: (width?: number, height?: number) => void
}
</script>

<script setup lang="ts">
import { BrTooltip } from "@bios/ui-br"
import { useDemoData } from '../utils/use-demo-data'

const props = defineProps<{
  chart: BChart
  options: ChartOptions
}>()
const emit = defineEmits<{
  (e: 'setup', _1: any): void;
  (e: 'error', _1: any): void;
}>();

const { chart } = toRefs(props)

const { demoDataOptions, activedemoDataIndex, activeDemoData, downloadActiveDemoData } = useDemoData(chart)

const isChartError = ref(false)
const onSetup = (_1: any) => { isChartError.value = false; emit('setup', _1) }
const onError = (_1: any) => { isChartError.value = true; emit('error', _1) }

const vueChartRef = ref<ChartComponentCommon>()
const renderAsyc = async () => {
  if (vueChartRef.value) await vueChartRef.value.renderAsyc()
}
const setSize = (w?: number, h?: number) => {
  if (vueChartRef.value) vueChartRef.value.setSize(w, h)
}

const vueChartComponent = BIOS.vueChartLoaders[chart.value.vchart_uuid].getVueComponent()
const formatDemoDataset = BIOS.vueChartLoaders[chart.value.vchart_uuid].formatDemoDataSet
const vueChartProps = computed(() => ({
  ...(formatDemoDataset ? formatDemoDataset(activeDemoData.value.datasets) : {}),
  browserOptions: props.options
}))
watch(activedemoDataIndex, () => vueChartRef.value?.renderAsyc()) // 示例数据集变化时重新渲染图表浏览器

const styles: StyleDataSet = {
  demoDataSelectionRow: { top: props.options.toolboxPosition === 'inner' ? 0 : `-${props.options.toolboxOuterOffset}px` }
}

defineExpose({ renderAsyc, setSize })
</script>

<template>
  <div class="min-h-40px">
    <div class="relative">
      <!-- 示例数据集选择栏 -->
      <div class="absolute fx-l sx-2 z-999" :style="styles.demoDataSelectionRow">
        <BrTooltip content="选择预设的示例数据集用于绘图" v-if="options.showDemoDataSelectionButton && demoDataOptions.length > 0">
          <n-select v-model:value="activedemoDataIndex" :options="demoDataOptions" class="w-200px" />
        </BrTooltip>
        <BrTooltip v-if="options.showDemoDataDownloadButton" content="下载当前选择的示例数据集到本地">
          <n-button :disabled="isChartError" @click="downloadActiveDemoData"><i-ic-outline-download /></n-button>
        </BrTooltip>
      </div>
      <!-- 渲染图 -->
      <component ref="vueChartRef" :is="vueChartComponent" v-bind="vueChartProps" @setup="onSetup" @error="onError" />
    </div>
  </div>
</template>
