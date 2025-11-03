<script setup lang="ts">
//## 任务列表页 ##//
import { taskApi } from '@/api'
import { TaskListDataTable, getTaskOperationButtons, type ShownTaskType } from '@bios/ui/models'
import { isStoppedCode } from '@bios/ui/models'

BIOS.navi.list('TASK')

const operations = getTaskOperationButtons({ showDetailButton: true })
const taskType = useLocalStorage<ShownTaskType>('site-task-list-dtype', 'PIPELINE')
const taskTypeCode = computed(() => {
  if (taskType.value === 'PIPELINE') return 20
  if (taskType.value === 'MODULE') return 30
  return [20, 30]
})
const { data: taskList, run: getTaskList } = useRequest(() => BIOS.await(() => taskApi.list({ type: taskTypeCode.value })))
watch(taskType, getTaskList)

// 轮询请求刷新任务状态
const INTERVAL = 2000
const dataTableKey = ref(0)
const { cancel } = useRequest(
  async () => {
    if (!taskList.value?.length) return
    const unstoppedTaskList = taskList.value?.filter(d => !isStoppedCode(d.status))
    const unstoppedTaskIdList = unstoppedTaskList.map(d => d.id)
    if (unstoppedTaskIdList.length === 0) {
      cancel()
      return
    }
    const respTaskList = await taskApi.getStatusForTaskList(unstoppedTaskIdList)
    for (let index = 0; index < unstoppedTaskList.length; index++) {
      const task = unstoppedTaskList[index]
      const respTask = respTaskList[index]
      task.status = respTask.status
      task.submitted_at = respTask.submitted_at
      task.stopped_at = respTask.stopped_at
      dataTableKey.value += 1 // 强制刷新表格
    }
  },
  {
    pollingInterval: INTERVAL,
    loadingDelay: INTERVAL,
  }
)
</script>

<template>
  <TaskListDataTable v-if="taskList" :key="dataTableKey" :api="taskApi" :records="taskList" :task-type="taskType" :operation-keys="operations">
    <template #custom-actions>
      <div class="fx-l text-nowrap">
        <n-radio-group v-model:value="taskType" size="small">
          <n-radio-button value="ALL" label="所有任务" />
          <n-radio-button value="PIPELINE" label="流程任务" />
          <n-radio-button value="MODULE" label="模块任务" />
        </n-radio-group>
      </div>
    </template>
  </TaskListDataTable>
</template>
