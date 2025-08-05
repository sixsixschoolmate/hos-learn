<script setup lang="ts">
interface Props { }
const props = defineProps<Props>()

// 与 OvizChartCoder 保持接口一致
const getValidatedData = () => Promise.resolve({})
defineExpose({ getValidatedData })
</script>

<template>
  <div>{{ props }}</div>
</template>
