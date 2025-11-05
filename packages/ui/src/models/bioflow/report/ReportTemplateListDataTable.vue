<script setup lang="ts">
interface Props {
  data: BReportTemplate[]
  mode: 'view' | 'edit'
  module?: BModule
}
const props = defineProps<Props>()
</script>

<template>
  <div>{{ props.data }}</div>
</template>
