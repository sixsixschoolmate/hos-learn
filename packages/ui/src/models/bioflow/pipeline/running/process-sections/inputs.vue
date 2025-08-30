<script setup lang="ts">
interface Props { }
const props = defineProps<Props>()

const validate = async () => {
  return Promise.reject("xxx")
}
defineExpose({ validate })
</script>

<template>
  <div class=" bg-red">inputs</div>
</template>
