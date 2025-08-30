<script setup lang="ts">
interface Props { }
const props = defineProps<Props>()

const validate = async () => {
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div class="w-full bg-green">{{ props }}</div>
</template>
