<template>
  <div>
    <NButton class="w-full" size="small" type="primary" @click="toggle">Customize Comments</NButton>
    <n-modal v-model:show="visible">
      <NCard closable @close="toggle" class="w-[80%] min-w-500px"></NCard>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { NButton } from 'naive-ui'
import { ref } from 'vue'

defineProps<{}>()

const visible = ref(false)
const toggle = () => (visible.value = !visible.value)
</script>
