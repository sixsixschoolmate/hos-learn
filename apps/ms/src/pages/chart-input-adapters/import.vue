<script setup lang="ts">
import { ModelDataImportCard } from '@bios/ui/models'
import { chartInputAdapterApi } from '@/api'
BIOS.navi.setAction('CHART_INPUT_ADAPTER', { label: "导入", key: "import" })
</script>

<template>
  <ModelDataImportCard :api="chartInputAdapterApi" />
</template>