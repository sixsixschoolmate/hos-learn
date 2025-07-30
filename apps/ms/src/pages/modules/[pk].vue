<script setup lang="ts">
import { moduleApi } from '@/api'
import { useRoutePk } from '@bios/utils/vue'

const pk = useRoutePk()

const routeKey = 'modules'
window.biosNavi.list(routeKey)
const { data: record } = useRequest(() => window.biosBlock(() => moduleApi.retrieve(pk)))
</script>

<template>
    <div>{{ record }}</div>
</template>
