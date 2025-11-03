<script setup lang="ts">
import { ServerEditTabs } from '@bios/ui/models'
import { useBlockedRetrieve } from '@bios/request/use'
import { serverApi } from '@/api'

const { record: server } = useBlockedRetrieve(serverApi.retrieve, 'SERVER', 'edit')
</script>

<template>
  <ServerEditTabs v-if="server" :server="server" :api="serverApi" />
</template>
