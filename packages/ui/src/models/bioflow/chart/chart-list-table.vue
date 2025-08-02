<script setup lang="ts">
// 适用于展示【模块】资源的数据表，除表格外还包含顶部标签列表、搜索栏和功能按钮。
import { ModelDataTableWrap2, useCachedOperationKeys, type DataTableColumn, type OperationKeyType } from '../../data-table'

type M = BChart
const props = withDefaults(
    defineProps<{
        /** 即 moduleApi 对象 */
        api: ApiType<M>
        /** 模块对象数组 */
        records?: M[]
        /** 是否启用对象权限控制 (default: false) */
        obpm?: boolean
        /** 路由关键字 (default: 'modules') */
        routeKey?: string
        /** 对象操作按钮配置 (默认展示 detail, edit, running, 隐藏 poster, export, destroy) */
        operationKeys?: OperationKeyType[]
    }>(), {
    obpm: false,
    routeKey: 'modules'
})

const extraColumns = (): DataTableColumn<M>[] => []

const operationKeys = useCachedOperationKeys("bios-chart-list-operations",
    props.operationKeys ?? [
        { key: 'poster', checked: false },
        { key: 'detail', checked: true },
        { key: "edit", checked: true },
        { key: "export", checked: false },
        // { key: "running", checked: true },
        { key: "destroy", checked: false },
    ])
</script>

<template>
    <ModelDataTableWrap2 :api="api" :records="records" :obpm="obpm" :route-key="routeKey"
        v-model:operation-keys="operationKeys" :extra-columns="extraColumns" />
</template>
