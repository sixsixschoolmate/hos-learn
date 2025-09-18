<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModelDetailFrame, ModuleDetailTabs } from '@bios/ui/models'
import { moduleApi, moduleContainerApi } from '@/api'

const operationKeys = ['poster', 'edit', 'export', 'run', 'destroy']
const { record } = useBlockedRetrieve(moduleApi.retrieve, 'MODULE', 'detail')
const getContainerList = () => moduleContainerApi.list({ module: record.value!.id })
</script>

<template>
  <ModelDetailFrame bc-key="MODULE" v-model:record="record" :operation-keys="operationKeys" :api="moduleApi">
    <ModuleDetailTabs v-if="record" :record="record" :container-api="moduleContainerApi"
      :get-container-list="getContainerList" />
  </ModelDetailFrame>
</template>
