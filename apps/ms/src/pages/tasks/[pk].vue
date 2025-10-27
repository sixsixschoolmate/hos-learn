<script setup lang="ts">
import { ModelDetailFrame, TaskDetailCard, getTaskOperationButtons } from '@bios/ui/models'
import { useBlockedRetrieve } from '@bios/request/use'
import { taskApi } from '@/api'

const operationKeys = getTaskOperationButtons({ showDetailButton: false })
const { record: task } = useBlockedRetrieve(taskApi.retrieve, 'TASK', 'detail')
</script>

<template>
  <ModelDetailFrame bc-key="TASK" v-model:record="task" :operation-keys="operationKeys" :api="taskApi">
    <TaskDetailCard v-if="task" :task="task" />
  </ModelDetailFrame>
</template>
