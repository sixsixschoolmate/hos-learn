<script setup lang="ts">
interface Props { subtask: BSubtask }
const props = defineProps<Props>()
const text = JSON.stringify(props.subtask.params, null, 2)
</script>

<template>
  <pre>{{ text }}</pre>
</template>
