<script lang="ts">
import JSZip from 'jszip';
import saveAs from 'file-saver';
import { computedRef } from '@bios/utils/vue';
import { BrTooltip } from "@bios/ui-br";
// import DataUploader from './data-uploader.vue';
import type { ChartBrowserOptions } from './types'
import { SCENE_CONFS } from './scene'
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

const options = computed(() => Object.assign({
  scene: 'DEFAULT',
  toolboxPosition: 'inner',
  toolboxOuterOffset: 50,
} as ChartBrowserOptions, props.options ?? {}))

const sceneConf = computed(() => SCENE_CONFS[props.options?.scene ?? 'DEFAULT'])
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

const chartFileKeyQueryDict = computed(() => Object.fromEntries((props.chart.filekeys.map(d => [d.filekey, d]))))

const demoDataList = computedRef(() => props.chart.demodata, { deep: true })
const demoDataOptions = computed(() => demoDataList.value.map((ds, idx) => ({ label: ds.name, value: idx })))
const ActivedemoDataIndex = useLocalStorage(`bios-chart-active-demo-dataset-${props.chart.id}`, 0)
const activeDemoData = computed(() => demoDataList.value[ActivedemoDataIndex.value])
watch(demoDataOptions, a => { if (ActivedemoDataIndex.value >= a.length) ActivedemoDataIndex.value = 0 }, { immediate: true })
const downloadActiveDemoData = async () => {
  if (isNil(props.chart) || isNil(activeDemoData.value)) return
  const { name, datasets } = activeDemoData.value
  const prefix = `${props.chart.name.replace(/\s+/g, '_')}-${name.replace(/\s+/g, '_')}`
  const zip = new JSZip()
  datasets.forEach(({ filekey, files }) => {
    if (files.length === 0) throw new Error(`${filekey} 对应的文件列表是空的`)
    const fileKeyInfo = chartFileKeyQueryDict.value[filekey]
    if (fileKeyInfo.multiple) {
      files.forEach((content, index) => {
        const filename = `${prefix}-${filekey}-${index}.txt`
        zip.file(filename, content)
      })
    } else {
      const filename = `${prefix}-${filekey}.txt`
      zip.file(filename, files[0])
    }
  })
  const content = await zip.generateAsync({ type: 'blob' })
  saveAs(content, `${prefix}.zip`)
}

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
