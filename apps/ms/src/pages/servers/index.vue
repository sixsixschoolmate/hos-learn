<script setup lang="ts">
import { serverApi } from '@/api'
import { ServerListTable } from '@bios/ui/models'

BIOS.navi.list('SERVER')
const { data: records } = useRequest(() => BIOS.await(serverApi.list))
</script>

<template>
  <ServerListTable :api="serverApi" :records="records" />
</template>
