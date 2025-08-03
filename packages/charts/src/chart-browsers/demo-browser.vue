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
  options?: ChartBrowserOptions
}
const props = defineProps<Props>()
// const emit = defineEmits<{
//   (e: 'setup'): void
//   (e: 'error'): void
// }>();

const chart = ref(cloneDeep(props.chart))
const options = computed(() => Object.assign({
  scene: 'DEFAULT',
  toolboxPosition: 'inner',
  toolboxOuterOffset: 50,
} as ChartBrowserOptions, props.options ?? {}))

const sceneConf = computed(() => SCENE_CONFS[props.options?.scene ?? 'DEFAULT'])
const { demoDataOptions, ActivedemoDataIndex, downloadActiveDemoData } = useDemoData(chart)

const failed = ref(false)
// const onSetup = () => {
//   failed.value = false
//   emit('setup')
// }
// const onFailed = () => {
//   failed.value = true
//   emit('error')
// }
// const asyncComp = ref()
// const component = props.chart.category === 'vue' ? window.bs.chartLoaders[props.chart.name]() : undefined
// const transfer = props.chart.category === 'vue' ? window.bs.transfers[props.chart.name] : undefined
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
    top: options.value.toolboxPosition === 'inner' ? 0 : `-${options.value.toolboxOuterOffset}px`
  }
}
</script>

<template>
  <template v-if="chart.category === 'default'"></template>
  <div v-else class="relative">
    <!-- 示例数据集选择栏 -->
    <div class="relative fx-l sx-2 z-999" :style="styles.demoDataSelectionRow">
      <BrTooltip content="选择预设的示例数据集用于绘图" v-if="sceneConf.showDemoDataSelectionButton && demoDataOptions.length > 0">
        <n-select v-model:value="ActivedemoDataIndex" :options="demoDataOptions" class="w-200px" />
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
  </div>
</template>
