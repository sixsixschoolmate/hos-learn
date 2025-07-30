<script setup lang="ts">
import { moduleApi } from '@/api'
import { ModuleDataTable } from '@bios/ui/models'

const routeKey = 'modules'
window.biosNavi.list(routeKey)
const { data: records } = useRequest(moduleApi.list)
</script>

<template>
  <ModuleDataTable :api-set="moduleApi" :records="records ?? []" />
</template>
