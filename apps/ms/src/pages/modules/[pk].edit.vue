<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModuleEditTabs } from '@bios/ui/models'
import { moduleApi } from '@/api'

const { record } = useBlockedRetrieve(moduleApi.retrieve, moduleApi.routeKey, 'edit')
</script>

<template>
  <ModuleEditTabs v-if="record" :record="record"></ModuleEditTabs>
</template>
