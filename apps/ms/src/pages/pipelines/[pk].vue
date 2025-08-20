<script setup lang="ts">
import { useRoutePk } from '@bios/request/use'

const pk = useRoutePk()
const router = useRouter()
router.replace(`/pipelines/${pk}/edit`)
</script>

<template>
</template>
