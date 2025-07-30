<script setup lang="ts">
import { moduleApi } from '@/api'
import { ModuleDataTable } from '@bios/ui/data-model'

const routeKey = 'modules'
window.biosNavi.list(routeKey)

const { data: records } = useRequest(moduleApi.list)
// const _export = (row: BModule) => moduleApi.exportInstance(row.id)
// const destroy = (row: BModule) => moduleApi.destroy(row.id)
</script>

<template>
  <ModuleDataTable :records="records ?? []" />
</template>
