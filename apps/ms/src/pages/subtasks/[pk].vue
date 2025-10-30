<script setup lang="ts">
import { ModelDetailFrame, SubtaskDetailTabs, getSubtaskOperationButtons } from '@bios/ui/models'
import { useRoutePk } from '@bios/request/use'
import { subtaskApi, chartApi } from '@/api'
import type { BrTreeNode } from '@bios/ui-br'

const SUBTASK_ID = useRoutePk()
const { data: subtask } = useRequest(async () => {
  BIOS.navi.setAction('TASK', { label: '-' })
  const subtaskResp = await BIOS.await(() => subtaskApi.retrieve(SUBTASK_ID))
  const taskConf = { label: subtaskResp.task.name, key: String(subtaskResp.task.id) }
  BIOS.navi.setAction('TASK', taskConf, subtaskResp.name)
  return subtaskResp
})

const operations = getSubtaskOperationButtons()
provide('getSubtaskStatus', async (pk: number) => subtaskApi.getStatus(pk))
provide('getSubtaskOutputTree', async (pk: number, relpath?: string): Promise<BrTreeNode> => subtaskApi.getOutputTree(pk, { relpath }))
provide('getSubtaskFileLink', async (pk: number, relpath: string): Promise<string> => subtaskApi.getFileLink(pk, { relpath }))
provide('getSubtaskLogs', async (pk: number, offsetInfo: [number, number]) => subtaskApi.getLogs(pk, offsetInfo, 1024 * 200))
provide('getChartInstance', async (pk: number) => BIOS.await(() => chartApi.retrieve(pk)))
</script>

<template>
  <ModelDetailFrame bc-key="SUBTASK" v-model:record="subtask" :operation-keys="operations" :api="subtaskApi">
    <template #extra-subtitle>
      <div class="sx-2">
        <n-text>{{ subtask?.status }}</n-text>
        <n-text>{{ subtask?.submitted_at }}</n-text>
        <n-text>~</n-text>
        <n-text>{{ subtask?.stopped_at }}</n-text>
      </div>
    </template>
    <SubtaskDetailTabs :subtask="subtask" />
  </ModelDetailFrame>
</template>
