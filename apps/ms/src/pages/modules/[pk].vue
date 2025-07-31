<script setup lang="ts">
import { moduleApi } from '@/api'
import { ModelDetailFrame, ModuleDetailTabs } from '@bios/ui/models'
import { useBlockedRetrieve } from '@bios/request/use'

const routeKey = 'modules'
const operationKeys = ['poster', 'edit', 'export', 'running', 'destroy']
const { record } = useBlockedRetrieve(moduleApi.retrieve, routeKey)
</script>

<template>
  <ModelDetailFrame :record="record" :operation-keys="operationKeys" :api-set="moduleApi">
    <ModuleDetailTabs v-if="record" :record="record" />
  </ModelDetailFrame>
</template>
