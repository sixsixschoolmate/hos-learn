<script setup lang="ts">
import { ModelDetailFrame, TaskDetailCard, getTaskSpecialOperationButtons } from '@bios/ui/models'
import { useBlockedRetrieve } from '@bios/request/use'
import { taskApi } from '@/api'

const operationKeys = [...getTaskSpecialOperationButtons(), 'export', 'destroy']
const { record: task } = useBlockedRetrieve(taskApi.retrieve, 'TASK', 'detail')
</script>

<template>
  <ModelDetailFrame bc-key="TASK" v-model:record="task" :operation-keys="operationKeys" :api="taskApi">
    <TaskDetailCard v-if="task" :task="task" />
  </ModelDetailFrame>
</template>
