<script setup lang="ts">
import { useProcessStore } from './store'

const store = useProcessStore()
const props = defineProps<{}>()

const validate = async () => {
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div class="w-full bg-green">{{ props }}</div>
</template>
