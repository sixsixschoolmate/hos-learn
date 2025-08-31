<script setup lang="ts">
import { BrCodeEditor } from '@bios/ui-br'
import { useCsvData } from './utils'
import type { FileRow } from './typing'

const props = defineProps<{ value: FileRow[]; height: number; tsv?: boolean }>()
const emit = defineEmits<{ (e: 'update:value', value: FileRow[]): void }>()
const { data, emittedData, emittedDataHash, loadData } = useCsvData(props)
watch(() => props.value, loadData, { deep: true })
watch(emittedDataHash, () => emit('update:value', emittedData.value))
</script>

<template>
  <BrCodeEditor v-model:value="data" language="tsv" :height="height" />
</template>
