<script setup lang="ts">
// 适用于展示【模块】资源的数据表，除表格外还包含顶部标签列表、搜索栏和功能按钮。
import { ModelDataTableWrap2, useCacheInstanceOperationList, type DataTableColumn, type OperationKeyType } from '../../data-table'

const props = withDefaults(
  defineProps<{
    /** 即 moduleApi 对象 */
    api: ApiType<BChartInputAdapter>
    /** 模块对象数组 */
    records?: BChartInputAdapter[]
    /** 是否启用对象权限控制 (default: false) */
    obpm?: boolean
    /** 对象操作按钮配置 (默认展示 detail, edit, run, 隐藏 poster, export, destroy) */
    operationKeys?: OperationKeyType[]
  }>(),
  {
    obpm: false,
  }
)

const extraColumns = (): DataTableColumn<BChartInputAdapter>[] => []

const operationKeys = useCacheInstanceOperationList(
  'chartinputadapter',
  props.operationKeys ?? [
    // { key: 'poster', checked: false },
    // { key: 'detail', checked: true },
    { key: 'edit', checked: true },
    { key: 'export', checked: false },
    // { key: "run", checked: true },
    { key: 'destroy', checked: false },
  ]
)
</script>

<template>
  <ModelDataTableWrap2
    bc-key="CHART_INPUT_ADAPTER"
    :api="api"
    :records="records"
    :obpm="obpm"
    v-model:operation-keys="operationKeys"
    :extra-columns="extraColumns"
  />
</template>
