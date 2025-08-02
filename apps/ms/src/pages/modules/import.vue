<script lang="ts">
BIOS.navi.setAction('modules', { label: "导入", key: "import" })
</script>

<script setup lang="ts">
import { ModelDataImportCard } from '@bios/ui/models'
import { moduleApi } from '@/api'
</script>

<template>
  <ModelDataImportCard :api="moduleApi" />
</template>