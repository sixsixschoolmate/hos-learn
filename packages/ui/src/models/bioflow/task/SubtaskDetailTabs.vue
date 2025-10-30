<script setup lang="ts">
import { getInject, hashableLazyLoadingTabRef } from '@bios/utils/vue'
import SubtaskFiles from './subtask-tabs/SubtaskFiles.vue'
import SubtaskLogs from './subtask-tabs/SubtaskLogs.vue'
import SubtaskParams from './subtask-tabs/SubtaskParams.vue'
import { isStoppedCode } from './task-digraph/status'

const getStatusOfSubtask = getInject<(pk: number) => Promise<BSubtask>>('getStatusOfSubtask', {
  message: 'SubtaskDetailTabs 必须在提供 getStatusOfSubtask 的组件内使用',
  required: true,
  alert: true,
})

const props = defineProps<{ subtask: BSubtask | undefined }>()
const subtask = toRef(props.subtask)

const { tabValue, loadedTabs } = hashableLazyLoadingTabRef('files', 'bios-subtask-detail-active-tab', {
  onFirstLoad: async _current => {},
})

const { cancel } = useRequest(
  async () => {
    if (!props.subtask) return
    const subtaskResp = await getStatusOfSubtask(props.subtask.id)
    const subtaskProxy = { ...subtask.value } as BSubtask
    subtaskProxy.status = subtaskResp.status
    subtaskProxy.submitted_at = subtaskResp.submitted_at
    subtaskProxy.stopped_at = subtaskResp.stopped_at
    subtask.value = subtaskProxy // 触发更新
    if (isStoppedCode(subtask.value!.status)) cancel()
  },
  { pollingInterval: 10000 }
)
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
  </n-tabs>
</template>
