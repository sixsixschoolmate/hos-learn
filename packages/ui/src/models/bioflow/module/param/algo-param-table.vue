<script setup lang="ts">
import type { DataTableColumn } from 'naive-ui'
import { BrModalableTruncatedText } from '../../../../br-components'

const props = defineProps<{ data: BModuleParam[] }>()
const params = computed(() => props.data.filter(d => !d.is_input && !d.is_output))
const columns: DataTableColumn<BModuleParam>[] = [
  { title: '参数名称', key: 'name', minWidth: 200 },
  { title: '简写参数', key: 'flag', minWidth: 82 },
  { title: '完整参数', key: 'long_flag', minWidth: 250 },
  {
    title: '是否必须',
    key: 'required',
    minWidth: 82,
    render: row => row.required ? 'Yes' : 'No',
  },
  { title: '参数类型', key: 'type', minWidth: 82 },
  {
    title: '参数类型附加信息',
    key: 'props',
    minWidth: 140,
    render: row => {
      const content = row.props ? JSON.stringify(row.props, undefined, 2) : ''
      return h(BrModalableTruncatedText, { content, size: 18 }, { default: () => h('pre', content) })
    },
  },
  { title: '默认值', key: 'default', minWidth: 300 },
  {
    title: '参数功能描述',
    key: 'description',
    minWidth: 400,
    render: row => h(BrModalableTruncatedText, { content: row.description, size: 60 }),
  },
]
</script>

<template>
  <n-data-table :bordered="false" :columns="columns" :data="params" :single-line="false" />
</template>
