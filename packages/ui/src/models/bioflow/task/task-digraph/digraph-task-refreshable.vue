<script setup lang="ts">
import { watch } from 'vue'
import { getInject } from '@bios/utils/vue'
import { isStoppedCode } from './status'
import TaskDigraphCard from './digraph-task.vue'

const getStatusForTask = getInject<(pk: number) => Promise<BTask>>('getStatusForTask', {
  message: "Component 'RefreshableTaskDigraph' requires injection 'getStatusForTask'.",
  required: true, alert: true,
})

interface Props { task: BTask; interval?: number }
const props = withDefaults(defineProps<Props>(), { interval: 10 })
const task = toRef(props.task)

const { cancel, run: refreshTaskStatus } = useRequest(
  async () => {
    const taskProxy = { ...task.value }
    const taskResp = await getStatusForTask(task.value.id)
    Object.assign(taskProxy, omit(taskResp, ['server', 'subtasks']))
    taskProxy.server.status = taskResp.server.status
    const subtaskDict = Object.fromEntries(taskResp.subtasks.map(subtask => [subtask.name, subtask]))
    taskProxy.subtasks = taskResp.subtasks.map(d => ({ ...d, ...subtaskDict[d.name] }))
    task.value = taskProxy // 响应式更新
  },
  {
    manual: true,
    pollingInterval: props.interval * 1000,
    loadingDelay: props.interval * 1000,
  }
)

if (!task.value.status || !isStoppedCode(task.value.status)) refreshTaskStatus()
watch(task, () => { if (isStoppedCode(task.value.status)) cancel() })

const mutate = (_task: BTask) => { task.value = _task }
defineExpose({ refresh: refreshTaskStatus, mutate })
</script>

<template>
  <TaskDigraphCard v-if="task" :task="task" class="h-full" />
</template>
