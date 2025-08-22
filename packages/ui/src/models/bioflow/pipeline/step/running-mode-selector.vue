<script lang="ts">
export const StepRunningMode = {
  Shell: 1,
  // Conda: 2,
  Docker: 3,
} as const
</script>

<script setup lang="ts">
const options = [
  { label: '在默认Shell下运行', value: StepRunningMode.Shell },
  { label: '在Docker容器中运行', value: StepRunningMode.Docker },
  // { label: '在Conda环境中运行', value: StepRunningMode.Conda },
]

defineProps<{ value: number }>()
const emit = defineEmits<{ (e: 'update:value', value: number): void }>()
const update = (v: number) => emit('update:value', v)
</script>

<template>
  <n-radio-group :value="value" @update:value="update">
    <n-radio-button v-for="mode in options" :key="mode.value" :value="mode.value" :label="mode.label" />
  </n-radio-group>
</template>
