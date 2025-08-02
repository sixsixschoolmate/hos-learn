<script setup lang="ts">
import { moduleApi } from '@/api'
import { ModuleListTable } from '@bios/ui/models'

BIOS.navi.list('MODULE')
const { data: records } = useRequest(() => BIOS.await(moduleApi.list))
</script>

<template>
  <ModuleListTable :api="moduleApi" :records="records" />
</template>
