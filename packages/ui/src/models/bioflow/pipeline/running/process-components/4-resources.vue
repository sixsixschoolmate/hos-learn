<script setup lang="ts">
import { PipelineRunningStartBoard, type SubmitPayload } from '../start-board'
import { useProcessStore } from './store'

const store = useProcessStore()
const emit = defineEmits<{ (e: 'submit', data: SubmitPayload): void }>()
const onSubmit = async (payload: SubmitPayload) => { emit('submit', payload) }
defineExpose({ validate: () => Promise.resolve(true) })
</script>

<template>
  <PipelineRunningStartBoard :name-prefix="store.pipeline.name" @submit="onSubmit" />
</template>
