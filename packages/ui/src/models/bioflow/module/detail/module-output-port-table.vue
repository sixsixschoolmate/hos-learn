<script setup lang="ts">
import type { DataTableColumn } from 'naive-ui';

defineProps<{ data: BModuleOutput[] }>()
const columns: DataTableColumn<BModuleOutput>[] = [
  { title: '输出名称', key: 'name' },
  { title: '输出路径', key: 'value' },
  {
    title: '是否是目录',
    key: 'is_dir',
    render: rowData => rowData.is_dir ? 'Yes' : 'No'
  }
]
</script>

<template>
  <n-data-table :bordered="false" :columns="columns" :data="data" :single-line="false" />
</template>
