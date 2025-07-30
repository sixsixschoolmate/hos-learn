<script setup lang="ts">
import { moduleApi } from '@/api'
import { ModuleDataTable } from '@bios/ui/models'

window.biosNavi.list('modules')
const { data: records } = useRequest(() => window.biosBlock(moduleApi.list))
</script>

<template>
  <ModuleDataTable :api-set="moduleApi" :records="records" />
</template>
