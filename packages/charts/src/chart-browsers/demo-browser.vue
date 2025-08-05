<script lang="ts">
import { getRandomString } from "@bios/utils/random"

type ChartComponentCommon = {
  renderAsyc: () => Promise<void>;
  setSize: (width?: number, height?: number) => void
}
</script>

<script setup lang="ts">
import { BrTooltip } from "@bios/ui-br"
import OvizChart from './oviz/oviz-chart.vue'
import { useDemoData } from './utils/use-demo-data'

const props = defineProps<{
  chart: BChart
  api: ApiType<BChart>
  options: ChartBrowserOptions
}>()
const emit = defineEmits<{
  (e: 'setup', _1: any): void;
  (e: 'error', _1: any): void;
}>();

const { chart } = toRefs(props)
const isVueChart = computed(() => chart.value.category === 'vue')

const { demoDataOptions, activedemoDataIndex, activeDemoData, downloadActiveDemoData } = useDemoData(chart)

const isChartError = ref(false)
const onSetup = (_1: any) => { isChartError.value = false; emit('setup', _1) }
const onError = (_1: any) => { isChartError.value = true; emit('error', _1) }

const vueChartRef = ref<ChartComponentCommon>()
const ovizChartRef = ref<ChartComponentCommon>()
const ChartRefs = { default: ovizChartRef, vue: vueChartRef }
const renderAsyc = async () => {
  const _renderAsync = ChartRefs[props.chart.category].value?.renderAsyc
  if (_renderAsync) await _renderAsync()
}
const setSize = (w?: number, h?: number) => {
  const _setSize = ChartRefs[props.chart.category].value?.setSize
  if (_setSize) _setSize(w, h)
}

//- vue chart -//

const vueChartComponent = isVueChart.value ? BIOS.vueChartLoaders[chart.value.vchart_uuid].getVueComponent() : undefined
const formatDemoDataset = isVueChart.value ? BIOS.vueChartLoaders[chart.value.vchart_uuid].formatDemoDataSet : undefined
const vueChartProps = computed(() => ({
  ...(formatDemoDataset ? formatDemoDataset(activeDemoData.value.datasets) : {}),
  browserOptions: props.options
}))
watch(activedemoDataIndex, () => vueChartRef.value?.renderAsyc()) // 示例数据集变化时重新渲染图表浏览器

// 当切换测试数据集或修改测试数据集时，实时更新 chosen_file_paths
const userStore = window.oviz.$useCurrentUserStore()
const fkqdict = computed(() => Object.fromEntries(props.chart.filekeys.map(d => [d.filekey, d])))
watch([activedemoDataIndex, activeDemoData], ([newIndex, _1], [oldIndex, _2]) => {
  if (typeof newIndex !== 'number') return
  const urldata = Object.fromEntries(activeDemoData.value
    .datasets.filter(x => x.filekey)
    .map(({ filekey: fk, files: fs }) => {
      const fkd = fkqdict.value[fk]
      const res = fkd.multiple
        ? fs.map(str => ({ url: URL.createObjectURL(new Blob([str])) }))
        : { url: URL.createObjectURL(new Blob([fs.length > 0 ? fs[0] : ''])) }
      return [fk, res]
    })
  )
  userStore.setChosenFilePathsURL(urldata, '')
  // 只在用户手动切换时渲染
  if (!isNil(oldIndex)) nextTick(renderAsyc)
},
  { deep: true, immediate: true }
)

const styles: StyleDataSet = {
  demoDataSelectionRow: { top: props.options.toolboxPosition === 'inner' ? 0 : `-${props.options.toolboxOuterOffset}px` }
}

const ovid = getRandomString(10, { chars: ['uppercase'] })

defineExpose({ renderAsyc, setSize })
</script>

<template>
  <div class="min-h-40px">
    <!-- Oviz Chart -->
    <template v-if="chart.category === 'default'">
      <OvizChart ref="ovizChartRef" :ovid="ovid" :chart="chart" :options="props.options" @setup="onSetup"
        @error="onError">
        <template #top-left-toolbox>
          <!-- 示例数据集选择栏 -->
          <div class="absolute fx-l sx-2 z-999" :style="styles.demoDataSelectionRow">
            <BrTooltip content="选择预设的示例数据集用于绘图"
              v-if="options.showDemoDataSelectionButton && demoDataOptions.length > 0">
              <n-select v-model:value="activedemoDataIndex" :options="demoDataOptions" class="w-200px" />
            </BrTooltip>
            <BrTooltip v-if="options.showDemoDataDownloadButton" content="下载当前选择的示例数据集到本地">
              <n-button :disabled="isChartError" @click="downloadActiveDemoData"><i-ic-outline-download /></n-button>
            </BrTooltip>
          </div>
        </template>
      </OvizChart>
    </template>
    <!-- Vue Chart -->
    <div v-else class="relative">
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
