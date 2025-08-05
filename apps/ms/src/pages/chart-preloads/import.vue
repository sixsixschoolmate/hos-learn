<script setup lang="ts">
import { ModelDataImportCard } from '@bios/ui/models'
import { chartPreloadApi } from '@/api'
BIOS.navi.setAction('CHART_PRELOAD', { label: "导入", key: "import" })
</script>

<template>
    <ModelDataImportCard :api="chartPreloadApi" />
</template>