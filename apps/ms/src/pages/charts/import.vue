<script setup lang="ts">
import { ModelDataImportCard } from '@bios/ui/models'
import { chartApi } from '@/api'
BIOS.navi.setAction('CHART', { label: "导入", key: "import" })
</script>

<template>
    <ModelDataImportCard :api="chartApi" />
</template>