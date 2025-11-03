<script setup lang="ts">
// 适用于展示【模块】资源的数据表，除表格外还包含顶部标签列表、搜索栏和功能按钮。
import { ModelDataTableWrap2, useCachedOperationKeys, type DataTableColumn, type OperationKeyType } from '../../data-table'

const props = withDefaults(
  defineProps<{
    /** 即 moduleApi 对象 */
    api: ApiType<BServer>
    /** 模块对象数组 */
    records?: BServer[]
    /** 是否启用对象权限控制 (default: false) */
    obpm?: boolean
    /** 对象操作按钮配置 (默认展示 detail, edit, run, 隐藏 poster, export, destroy) */
    operationKeys?: OperationKeyType[]
  }>(),
  {
    obpm: false,
  }
)

const extraColumns = (): DataTableColumn<BServer>[] => [
  { title: '服务名称', key: 'service_name' },
  { title: '服务地址', key: 'service_address' },
  { title: '状态', key: 'status' },
  { title: '镜像注册中心', key: 'registry_url' },
]

const operationKeys = useCachedOperationKeys(
  'bios-server-list-operations',
  props.operationKeys ?? [
    { key: 'edit', checked: true },
    { key: 'export', checked: false },
    { key: 'destroy', checked: false },
  ]
)
</script>

<template>
  <ModelDataTableWrap2
    bc-key="SERVER"
    :api="api"
    :records="records"
    :obpm="obpm"
    v-model:operation-keys="operationKeys"
    :extra-columns="extraColumns"
    :extra-options="{ enableTagFilter: false, enableSelectionColumn: false }"
  />
</template>
