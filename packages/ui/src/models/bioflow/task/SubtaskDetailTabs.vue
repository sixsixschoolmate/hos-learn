<script setup lang="ts">
const props = defineProps<{ subtask: BSubtask | undefined }>()
</script>

<template>
  <div>{{ props }}</div>
</template>
