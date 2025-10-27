<script setup lang="ts">
import { taskApi } from '@/api'
import { TaskListTable, getTaskSpecialOperationButtons, type ShownTaskType } from '@bios/ui/models'

BIOS.navi.list('TASK')

const dtype = useLocalStorage<ShownTaskType>("bios-task-dtype", "PIPELINE")
const ptype = computed(() => {
  if (dtype.value === 'PIPELINE') return 20
  if (dtype.value === 'MODULE') return 30
  return [20, 30]
})
const { data, run } = useRequest(() => BIOS.await(() => taskApi.list({ type: ptype.value })))
watch(dtype, run)

const operationKeys = [
  ...getTaskSpecialOperationButtons(),
  { key: 'detail', checked: true },
  { key: "export", checked: false },
  { key: "destroy", checked: false },
]
</script>

<template>
  <TaskListTable v-if="data" :api="taskApi" :records="data" :task-type="dtype" :operation-keys="operationKeys">
    <template #custom-actions>
      <div class="fx-l text-nowrap">
        <n-radio-group v-model:value="dtype" size="small">
          <n-radio-button value="ALL" label="所有任务" />
          <n-radio-button value="PIPELINE" label="流程任务" />
          <n-radio-button value="MODULE" label="模块任务" />
        </n-radio-group>
      </div>
    </template>
  </TaskListTable>
</template>
