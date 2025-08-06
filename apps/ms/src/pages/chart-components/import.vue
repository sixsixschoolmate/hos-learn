<script setup lang="ts">
import { ModelDataImportCard } from '@bios/ui/models'
import { chartComponentApi } from '@/api'
BIOS.navi.setAction('CHART_COMPONENT', { label: "导入", key: "import" })
</script>

<template>
  <ModelDataImportCard :api="chartComponentApi" />
</template>