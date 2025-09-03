<script setup lang="ts">
import { BrCodeEditor } from '@bios/ui-br'
import { useJsonData } from './utils'

defineProps<{ height: number }>()
const { data, loadData } = useJsonData()

defineExpose({ reset: loadData })
</script>

<template>
  <BrCodeEditor v-model:value="data" language="json" :height="height" />
</template>
