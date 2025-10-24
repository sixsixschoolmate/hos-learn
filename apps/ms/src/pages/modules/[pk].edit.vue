<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModuleEditTabs } from '@bios/ui/models'
import { moduleApi, dataTagApi, moduleContainerApi, chartApi, chartInputAdapterApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record } = useBlockedRetrieve(moduleApi.retrieve, 'MODULE', 'edit')
const getContainerList = () => moduleApi.getImageList(record.value!.id)

provide('getChartList', () => chartApi.list({ fields: 'id,uuid,name,filekeys' }))
provide('getChartInstance', chartApi.retrieve)
provide('getChartInputAdapterList', chartInputAdapterApi.list)
</script>

<template>
  <ModuleEditTabs v-if="record" :record="record" :tags="tags ?? []" :api="moduleApi" :container-api="moduleContainerApi"
    :get-container-list="getContainerList" />
</template>
