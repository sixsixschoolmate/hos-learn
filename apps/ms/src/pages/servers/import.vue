<script setup lang="ts">
import { ModelDataImportCard } from '@bios/ui/models'
import { serverApi } from '@/api'
BIOS.navi.setAction('SERVER', { label: "导入", key: "import" })
</script>

<template>
  <ModelDataImportCard :api="serverApi" />
</template>