<script setup lang="ts" generic="T extends {id:number;}">
import { isNil } from 'lodash'
import { computed, onBeforeMount, ref } from 'vue'
import { NCollapseTransition, NTag, NButton, NPopconfirm, NInput, NDivider, NDataTable, NModal, type DataTableColumn } from 'naive-ui'
import { computedRef } from '@bios/utils'

const props = withDefaults(
    defineProps<{
        /** 数据实例列表总是由外部提供 */
        records: T[]
        /** 表格列的配置 */
        columns: DataTableColumn<T>[]
    }>(),
    {}
)

const updated = ref(false) // isDataUpdated
</script>

<template>
    <n-divider style="margin: 8px 0" />
    <n-data-table :key="String(updated)" size="small" :bordered="false" :data="records" :columns="columns"
        :row-key="(r: T) => r.id" :max-height="700" virtual-scroll />
</template>
