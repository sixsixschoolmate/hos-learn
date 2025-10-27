<script setup lang="ts">
const props = defineProps<{ task: BTask }>()
</script>

<template>
  <div>{{ props }}</div>
</template>

<route lang="yaml">
meta:
  disableContentScrolling: true
</route>
