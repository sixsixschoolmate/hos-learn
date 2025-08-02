<script setup lang="ts">
import { NCheckbox, type DataTableColumn } from 'naive-ui'

defineProps<{ data: BChartFileKey[] }>()
const columns: DataTableColumn<BChartFileKey>[] = [
  { title: '接口名称', key: 'filekey' },
  {
    title: '是否接收多个文件', key: 'multiple',
    render: row => h(NCheckbox, { disabled: true, checked: row.multiple, size: 'large' })
  },
]
</script>

<template>
  <n-data-table :bordered="false" :columns="columns" :data="data" :single-line="false" />
</template>
