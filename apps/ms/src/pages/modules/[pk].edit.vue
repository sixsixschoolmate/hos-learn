<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModuleEditTabs } from '@bios/ui/models'
import { moduleApi, dataTagApi, moduleContainerApi, chartApi, chartInputAdapterApi, reportTemplateApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record: module } = useBlockedRetrieve(moduleApi.retrieve, 'MODULE', 'edit')

provide('moduleApi', moduleApi)
provide('containerApi', moduleContainerApi)
provide('reportTemplateApi', reportTemplateApi)

provide('getChartList', () => chartApi.list({ fields: 'id,uuid,name,filekeys' }))
provide('getChartInstance', chartApi.retrieve)
provide('getChartInputAdapterList', chartInputAdapterApi.list)
provide('getModuleDockerImageList', () => moduleApi.getImageList(module.value!.id))
provide('getModuleReportTemplateList', () => moduleApi.getReportTemplateList(module.value!.id))
</script>

<template>
  <ModuleEditTabs v-if="module" :record="module" :tags="tags ?? []" />
</template>
