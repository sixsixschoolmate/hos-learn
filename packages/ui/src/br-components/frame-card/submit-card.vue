<script setup lang="ts">
interface Props {
  title?: string
  width?: string
  minWidth?: string
  height?: string
  submitText?: string
}
withDefaults(defineProps<Props>(), {
  width: '100%',
  minWidth: '800px',
  submitText: '提交',
})
const emit = defineEmits(['submit', 'close'])
const close = () => emit('close')
const submit = () => emit('submit')
</script>

<template>
  <n-card closable @close="close" :style="{ width, height, minWidth }">
    <template #header>
      <slot name="header">{{ title }}</slot>
    </template>
    <slot></slot>
    <template #footer>
      <div class="w-full flex justify-center">
        <n-button type="primary" @click="submit">{{ submitText }}</n-button>
      </div>
    </template>
  </n-card>
</template>
