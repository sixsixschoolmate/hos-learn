<script setup lang="ts">
interface Props { subtask: BSubtask }
const props = defineProps<Props>()
</script>

<template>
  <div>{{ props }}</div>
</template>
