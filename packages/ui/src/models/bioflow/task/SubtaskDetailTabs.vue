<script setup lang="ts">
import { groupBy } from 'lodash'
import { TaskChart } from '@bios/charts/chart-browsers'
import { getRequiredInject, hashableLazyLoadingTabRef } from '@bios/utils/vue'
import SubtaskFiles from './subtask-tabs/SubtaskFiles.vue'
import SubtaskLogs from './subtask-tabs/SubtaskLogs.vue'
import SubtaskParams from './subtask-tabs/SubtaskParams.vue'
import SubtaskReport from './subtask-tabs/SubtaskReport.vue'
import { isStoppedCode } from './task-digraph/status'

const getInjected = <T>(key: string) => getRequiredInject<T>(key, 'SubtaskDetailTabs')
const getSubtaskStatus = getInjected<(pk: number) => Promise<BSubtask>>('getSubtaskStatus')

const props = defineProps<{ subtask: BSubtask | undefined }>()
const subtask = toRef(props.subtask)

const { tabValue, loadedTabs } = hashableLazyLoadingTabRef('files', 'bios-subtask-detail-active-tab', {
  onFirstLoad: async _current => {},
})

// 定时刷新子任务状态
const INTERVAL = 2 * 1000
const { cancel, run } = useRequest(
  async () => {
    if (!subtask.value) return
    const subtaskResp = await getSubtaskStatus(subtask.value.id)
    const subtaskProxy = { ...subtask.value } as BSubtask
    subtaskProxy.status = subtaskResp.status
    subtaskProxy.submitted_at = subtaskResp.submitted_at
    subtaskProxy.stopped_at = subtaskResp.stopped_at
    subtask.value = subtaskProxy // 触发更新
    if (isStoppedCode(subtask.value.status)) cancel()
  },
  {
    manual: true,
    pollingInterval: INTERVAL,
  }
)
// 初始状态不是停止态则启动轮询
if (!isStoppedCode(subtask.value?.status)) run()

// 可视化绑定分组
const bindings = computed(() => subtask.value?.module.bindings || [])
const groupedBindings = computed(() => groupBy(bindings.value, d => d.chart.name))
const chartNameList = computed(() => Object.keys(groupedBindings.value))
const chartNameIdDict = computed(() => {
  const dict: Record<string, number> = {}
  chartNameList.value.forEach(name => {
    const bindingList = groupedBindings.value[name]
    dict[name] = bindingList[0].chart.id
  })
  return dict
})

const chartBrowserOptions: ChartOptions = {
  chartAlign: 'center',
  toolboxPosition: 'inner',
  toolboxOuterOffset: 50,
  keepSize: false,
  showSettingButton: true,
  showDemoDataSelectionButton: false,
  showDemoDataDownloadButton: false,
}
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="files" tab="运行结果" display-directive="show">
      <SubtaskFiles v-if="subtask && loadedTabs.files" :subtask="subtask" />
    </n-tab-pane>
    <n-tab-pane name="logs" tab="运行日志" display-directive="show">
      <SubtaskLogs v-if="subtask && loadedTabs.logs" :subtask="subtask" />
    </n-tab-pane>
    <n-tab-pane name="params" tab="参数详情" display-directive="show">
      <SubtaskParams v-if="subtask && loadedTabs.params" :subtask="subtask" />
    </n-tab-pane>
    <n-tab-pane name="reports" tab="分析报告" display-directive="show">
      <SubtaskReport v-if="subtask && loadedTabs.params" :subtask="subtask" />
    </n-tab-pane>
    <template v-for="chartName in chartNameList" :key="chartName">
      <n-tab-pane :name="`chart-${chartName}`" :tab="`可视化 - ${chartName}`" display-directive="show">
        <template v-if="subtask && loadedTabs[`chart-${chartName}`]">
          <TaskChart :subtask="subtask" :chart="chartNameIdDict[chartName]" :options="chartBrowserOptions" />
        </template>
      </n-tab-pane>
    </template>
  </n-tabs>
</template>
