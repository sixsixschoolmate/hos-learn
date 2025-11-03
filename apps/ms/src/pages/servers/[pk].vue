<script setup lang="ts">
import { useRoutePk } from '@bios/request/use'
const pk = useRoutePk()
const router = useRouter()
router.replace(`/servers/${pk}/edit`)
</script>

<template>
  <div></div>
</template>
