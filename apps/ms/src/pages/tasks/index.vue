<script setup lang="ts">
import { taskApi } from '@/api'
import { TaskListDataTable, getTaskOperationButtons, type ShownTaskType } from '@bios/ui/models'

BIOS.navi.list('TASK')

const operationKeys = getTaskOperationButtons({ showDetailButton: true })
const dtype = useLocalStorage<ShownTaskType>("bios-task-dtype", "PIPELINE")
const ptype = computed(() => {
  if (dtype.value === 'PIPELINE') return 20
  if (dtype.value === 'MODULE') return 30
  return [20, 30]
})
const { data, run } = useRequest(() => BIOS.await(() => taskApi.list({ type: ptype.value })))
watch(dtype, run)

</script>

<template>
  <TaskListDataTable v-if="data" :api="taskApi" :records="data" :task-type="dtype" :operation-keys="operationKeys">
    <template #custom-actions>
      <div class="fx-l text-nowrap">
        <n-radio-group v-model:value="dtype" size="small">
          <n-radio-button value="ALL" label="所有任务" />
          <n-radio-button value="PIPELINE" label="流程任务" />
          <n-radio-button value="MODULE" label="模块任务" />
        </n-radio-group>
      </div>
    </template>
  </TaskListDataTable>
</template>
