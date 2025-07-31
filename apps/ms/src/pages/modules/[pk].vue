<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModelDetailFrame, ModuleDetailTabs } from '@bios/ui/models'
import { moduleApi } from '@/api'

const routeKey = 'modules'
const operationKeys = ['poster', 'edit', 'export', 'running', 'destroy']
const { record } = useBlockedRetrieve(moduleApi.retrieve, routeKey)
</script>

<template>
  <ModelDetailFrame v-model:record="record" :operation-keys="operationKeys" :api-set="moduleApi">
    <ModuleDetailTabs v-if="record" :record="record" />
  </ModelDetailFrame>
</template>
