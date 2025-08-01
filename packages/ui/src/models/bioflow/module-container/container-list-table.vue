<script setup lang="ts">
// 适用于展示【模块】资源的数据表，除表格外还包含顶部标签列表、搜索栏和功能按钮。
// import { h } from 'vue'
// import { uniqBy } from 'lodash'
import { ModelDataTableWrap2, type OperationKeyType } from '../../data-table'

const props = withDefaults(
    defineProps<{
        api: ApiType<BModuleContainer>
        records?: BModuleContainer[]
        obpm?: boolean
        routeKey?: string
        operationKeys?: OperationKeyType[]
    }>(), {
    obpm: false,
    routeKey: 'module-containers'
})

const extraColumns = () => []

const operationKeys = useLocalStorage("bios-module-container-list-operations",
    props.operationKeys ?? [
        { key: 'detail', checked: true },
        { key: "edit", checked: true },
        { key: "export", checked: false },
        { key: "destroy", checked: false },
    ])
</script>

<template>
    <ModelDataTableWrap2 :api="api" :records="records" :obpm="obpm" :route-key="routeKey"
        v-model:operation-keys="operationKeys" :extra-columns="extraColumns" :extra-options="{}" />
</template>
