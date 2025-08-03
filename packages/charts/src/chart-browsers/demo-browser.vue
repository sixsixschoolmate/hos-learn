<script lang="ts">
import { BrTooltip } from "@bios/ui-br";
// import DataUploader from './data-uploader.vue';
import type { ChartBrowserOptions } from './types'
import { SCENE_CONFS } from './scene'
import { useDemoData } from './use-demo-data'
</script>

<script setup lang="ts">
interface Props {
  chart: BChart
  api: ApiType<BChart>
  options: ChartBrowserOptions
}
const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'setup'): void; (e: 'error'): void }>();

const chart = ref(cloneDeep(props.chart))
const isVueChart = computed(() => chart.value.category === 'vue')
const sceneConf = SCENE_CONFS[props.options.scene]

const { demoDataOptions, activedemoDataIndex, activeDemoData, downloadActiveDemoData } = useDemoData(chart)

const failed = ref(false)
const onSetup = () => { failed.value = false; emit('setup') }
const onError = () => { failed.value = true; emit('error') }

//- vue chart -//

const vueChartRef = ref<{ render: () => void }>()
const vueChartComponent = isVueChart.value ? BIOS.vueChartLoaders[chart.value.name]() : undefined
const vueChartTransfer = isVueChart.value ? BIOS.vueChartTransfers[chart.value.name] : undefined
const vueChartProps = computed(() => ({
  ...(vueChartTransfer ? vueChartTransfer(activeDemoData.value.datasets) : {}),
  browserOptions: props.options
}))
watch(activedemoDataIndex, () => vueChartRef.value?.render()) // 示例数据集变化时重新渲染图表浏览器

// isShowUpateBtn
// const showUpdateChartButton = ref(false)
// const updateChartDemoDataList = async () => {
//   await BIOS.await(() => props.api.update(props.chart.id, { demodata: demoDataList.value }))
//   BIOS.$message.success('示例数据集更新成功')
//   showUpdateChartButton.value = false
// }
// const onUpdateSuccess = (item: BDemoDataItem) => {
//   demoDataList.value.push(item)
//   ActivedemoDataIndex.value = demoDataList.value.length - 1
//   showUpdateChartButton.value = true
// }
// const getFiles = (path: (string | { source: string; depth: number })[]) => {
//   return Promise.resolve([])
// }
const styles: StyleDataSet = {
  demoDataSelectionRow: {
    top: props.options.toolboxPosition === 'inner' ? 0 : `-${props.options.toolboxOuterOffset}px`
  }
}
</script>

<template>
  <div class="min-h-40px">
    <!-- Oviz Chart -->
    <template v-if="chart.category === 'default'"></template>
    <!-- Vue Chart -->
    <div v-else class="relative">
      <!-- 示例数据集选择栏 -->
      <div class="absolute fx-l sx-2 z-999" :style="styles.demoDataSelectionRow">
        <BrTooltip content="选择预设的示例数据集用于绘图" v-if="sceneConf.showDemoDataSelectionButton && demoDataOptions.length > 0">
          <n-select v-model:value="activedemoDataIndex" :options="demoDataOptions" class="w-200px" />
        </BrTooltip>
        <BrTooltip v-if="sceneConf.showDownloadButton" content="下载当前选择的示例数据集到本地">
          <n-button :disabled="failed" @click="downloadActiveDemoData"><i-ic-outline-download /></n-button>
        </BrTooltip>
        <!-- <DataUploader :disabled="!chart.permissions?.can_edit || failed" v-if="sceneSettings.uploadDemo"
            :filekeys="chart.filekeys" :get-files="getFiles" @success="onUpdateSuccess" /> -->
        <!-- <n-button v-if="showUpdateChartButton" :disabled="failed" @click="updateChartDemoDataList">
            <i-ic-outline-upload />
            更新数据集
          </n-button> -->
      </div>
      <!-- 渲染图 -->
      <component ref="vueChartRef" :is="vueChartComponent" v-bind="vueChartProps" @setup="onSetup" @error="onError" />
    </div>
  </div>
</template>
