<script setup lang="ts">
import { taskApi } from '@/api'
import { TaskListTable } from '@bios/ui/models'

BIOS.navi.list('TASK')
const { data: records } = useRequest(() => BIOS.await(taskApi.list))
</script>

<template>
  <TaskListTable v-if="records" :api="taskApi" :records="records" />
</template>
