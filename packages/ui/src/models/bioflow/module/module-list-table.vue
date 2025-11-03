<script setup lang="ts" generic="T extends BModule">
// 适用于展示【模块】资源的数据表，除表格外还包含顶部标签列表、搜索栏和功能按钮。
import { h } from 'vue'
import { uniqBy } from 'lodash'
import { ModelDataTableWrap2, useCacheInstanceOperationList, type DataTableColumn, type OperationKeyType } from '../../data-table'

const props = withDefaults(
  defineProps<{
    /** 即 moduleApi 对象 */
    api: ApiType<T>
    /** 模块对象数组 */
    records?: T[]
    /** 是否启用对象权限控制 (default: false) */
    obpm?: boolean
    /** 对象操作按钮配置 (默认展示 detail, edit, run, 隐藏 poster, export, destroy) */
    operationKeys?: OperationKeyType[]
  }>(),
  {
    obpm: false,
  }
)

const extraColumns = (): DataTableColumn<T>[] => [
  {
    title: '可视化',
    key: 'charts',
    resizable: true,
    width: 150,
    ellipsis: true,
    titleAlign: 'center',
    render: (row: T) => {
      const charts = uniqBy(
        row.bindings.map(r => r.chart),
        'id'
      )
      const target = BIOS.site.defaultTarget
      const vnodes = charts.map(x => h('a', { href: `/charts/${x.id}`, target }, x.name))
      return h('div', { class: 'fy-l' }, vnodes)
    },
  },
  {
    title: '镜像数目',
    key: 'image_count',
    align: 'center',
    sorter: 'default',
    width: 100,
    render: (row: T) => (row.image_count === 0 ? '' : row.image_count),
  },
]

const operationKeys = useCacheInstanceOperationList(
  'module',
  props.operationKeys ?? [
    { key: 'poster', checked: false },
    { key: 'detail', checked: true },
    { key: 'edit', checked: true },
    { key: 'export', checked: false },
    { key: 'run', checked: true },
    { key: 'destroy', checked: false },
  ]
)
</script>

<template>
  <ModelDataTableWrap2
    bc-key="MODULE"
    :api="api"
    :records="records"
    :obpm="obpm"
    v-model:operation-keys="operationKeys"
    :extra-columns="extraColumns"
  />
</template>
