<script setup lang="ts">
defineProps<{ tip?: string }>()
const emit = defineEmits<{ (e: 'confirm'): void }>()
</script>

<template>
  <n-popconfirm positive-text="确定" negative-text="取消" @positive-click="emit('confirm')">
    <template #trigger>
      <slot>
        <n-button type="error" size="small">
          <i-material-symbols-delete-outline-rounded />
          删除
        </n-button>
      </slot>
    </template>
    <span>{{ tip ?? '确认继续删除吗？' }}</span>
  </n-popconfirm>
</template>
