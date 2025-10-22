<script setup lang="ts">
import { taskApi } from '@/api'
import { TaskListTable } from '@bios/ui/models'

BIOS.navi.list('TASK')
const { data } = useRequest(() => BIOS.await(taskApi.list))
</script>

<template>
  <TaskListTable v-if="data" :api="taskApi" :records="data.rows" />
</template>
