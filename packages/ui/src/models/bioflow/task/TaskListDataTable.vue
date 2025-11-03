<script setup lang="ts">
import type { DataTableColumn } from 'naive-ui'
import { ModelDataTableWrap2, useCacheInstanceOperationList, type OperationKeyType } from '../../data-table'

export type ShownTaskType = 'PIPELINE' | 'MODULE' | 'ALL'

const props = withDefaults(
  defineProps<{
    api: ApiType<BTaskDownload>
    records: BTaskDownload[]
    taskType: ShownTaskType
    obpm?: boolean
    operationKeys?: OperationKeyType[]
  }>(),
  {
    obpm: false,
  }
)

const extraColumns = (): DataTableColumn<BTaskDownload>[] =>
  props.taskType === 'MODULE'
    ? [
        { title: '任务状态', key: 'status', align: 'center' },
        { title: '分析模块', key: 'module', render: row => (row.module ? row.module.name : '<!--ERROR-->') },
      ]
    : []

const operationKeys = useCacheInstanceOperationList(
  'task',
  props.operationKeys ?? [
    { key: 'detail', checked: true },
    { key: 'export', checked: false },
    { key: 'destroy', checked: false },
  ]
)
</script>

<template>
  <ModelDataTableWrap2 bc-key="TASK" :api="api" :records="records" :obpm="obpm" v-model:operation-keys="operationKeys" :extra-columns="extraColumns">
    <template #custom-actions>
      <slot name="custom-actions"></slot>
    </template>
  </ModelDataTableWrap2>
</template>
