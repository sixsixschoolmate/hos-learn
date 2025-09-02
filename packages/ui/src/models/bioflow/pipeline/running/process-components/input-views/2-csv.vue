<script setup lang="ts">
import { BrCodeEditor } from '@bios/ui-br'
import { useCsvData } from './utils'

const props = defineProps<{ height: number; tsv?: boolean }>()
const sep = computed(() => (props.tsv ? '\t' : ','))
const { data } = useCsvData(sep)
</script>

<template>
  <BrCodeEditor v-model:value="data" language="tsv" :height="height" />
</template>
