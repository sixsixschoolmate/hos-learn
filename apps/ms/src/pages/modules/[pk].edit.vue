<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModuleEditTabs } from '@bios/ui/models'
import { moduleApi, dataTagApi, moduleContainerApi } from '@/api'

const { data: tags } = useRequest(dataTagApi.list)
const { record } = useBlockedRetrieve(moduleApi.retrieve, moduleApi.routeKey, 'edit')
const getContainerList = () => moduleApi.getContainerList(record.value!.id)
</script>

<template>
  <ModuleEditTabs v-if="record" :record="record" :tags="tags ?? []" :api="moduleApi" :container-api="moduleContainerApi"
    :get-container-list="getContainerList" />
</template>
