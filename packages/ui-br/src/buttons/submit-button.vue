<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { ButtonProps } from 'naive-ui'

const props = defineProps<{
  text?: string
  type?: ButtonProps['type']
  size?: ButtonProps['size']
  width?: number
  showDivider?: boolean
}>()
const emit = defineEmits<{ (e: 'click'): void }>()
const submit = () => { emit('click') }

const buttonProps: ButtonProps & { style: CSSProperties } = {
  type: props.type ?? 'primary',
  size: props.size ?? 'large',
  style: { width: `${props.width ?? 120}px` }
}
</script>

<template>
  <n-divider v-if="showDivider" />
  <div class="w-full fx-c py-16px">
    <n-button v-bind="buttonProps" @click="submit">{{ text ?? '提交' }}</n-button>
  </div>
</template>
