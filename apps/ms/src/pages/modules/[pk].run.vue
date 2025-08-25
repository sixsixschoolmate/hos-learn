<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModuleRunningPane } from '@bios/ui/models'
import { moduleApi } from '@/api'

const { record: module } = useBlockedRetrieve(moduleApi.retrieve, 'MODULE', 'run')
const getModuleContainerList = (pk: number) => moduleApi.getContainerList(pk)
</script>

<template>
  <ModuleRunningPane v-if="module" :module="module" :api="moduleApi"
    :get-module-container-list="getModuleContainerList" />
</template>
