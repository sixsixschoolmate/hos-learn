<script setup lang="ts">
import { moduleApi } from '@/api'
import { ModuleListTable } from '@bios/ui/models'

window.biosNavi.list('modules')
const { data: records } = useRequest(() => window.biosBlock(moduleApi.list))
</script>

<template>
  <ModuleListTable :api-set="moduleApi" :records="records" />
</template>
