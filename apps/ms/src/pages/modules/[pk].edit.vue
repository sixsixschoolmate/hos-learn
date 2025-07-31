<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModuleEditorTabs } from '@bios/ui/models'
import { moduleApi } from '@/api'

const { record } = useBlockedRetrieve(moduleApi.retrieve, moduleApi.routeKey, 'edit')
</script>

<template>
  <ModuleEditorTabs v-if="record" :record="record"></ModuleEditorTabs>
</template>
