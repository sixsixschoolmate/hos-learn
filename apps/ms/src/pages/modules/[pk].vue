<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModelDetailFrame, ModuleDetailTabs } from '@bios/ui/models'
import { moduleApi, moduleContainerApi, reportTemplateApi } from '@/api'

const operationKeys = ['poster', 'edit', 'export', 'run', 'destroy']
const { record: module } = useBlockedRetrieve(moduleApi.retrieve, 'MODULE', 'detail')

provide('containerApi', moduleContainerApi)
provide('reportTemplateApi', reportTemplateApi)

provide('getModuleDockerImageList', () => moduleApi.getImageList(module.value!.id))
provide('getModuleReportTemplateList', () => moduleApi.getReportTemplateList(module.value!.id))
</script>

<template>
  <ModelDetailFrame bc-key="MODULE" v-model:record="module" :operation-keys="operationKeys" :api="moduleApi">
    <ModuleDetailTabs v-if="module" :record="module" />
  </ModelDetailFrame>
</template>
