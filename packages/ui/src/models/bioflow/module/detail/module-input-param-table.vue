<script setup lang="ts">
import type { DataTableColumn } from 'naive-ui';

const props = defineProps<{ data: BModuleParam[] }>()
const inputParams = computed(() => props.data.filter(d => d.is_input))
const columns: DataTableColumn<BModuleParam>[] = [
  { title: '参数名称', key: 'name' },
  { title: '参数描述', key: 'description' },
  {
    title: '是否必须',
    key: 'required',
    render: rowData => rowData.required ? "Yes" : "No"
  },
]
</script>

<template>
  <n-data-table :bordered="false" :columns="columns" :data="inputParams" :single-line="false" />
</template>
