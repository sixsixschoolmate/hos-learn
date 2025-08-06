<script setup lang="ts">
import { ModelDataImportCard } from '@bios/ui/models'
import { pipelineApi } from '@/api'
BIOS.navi.setAction('PIPELINE', { label: "导入", key: "import" })
</script>

<template>
  <ModelDataImportCard :api="pipelineApi" />
</template>