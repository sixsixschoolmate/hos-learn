<script setup lang="ts" generic="T extends BModule">
import { uniqBy } from 'lodash'
import { computed, h, ref } from 'vue'
import type { ApiSetInfo } from '@bios/interfaces/apiset'
import {
    ModelDataTable,
    PosterModal,
    getIdColumn,
    getCreatedAtColumn,
    getCreatedByColumn,
    getUpdatedAtColumn,
    getUpdatedByColumn,
    useNameColumn,
    useOperationColumn,
    type DataTableColumn,
    type OperationKeyType,
} from '../../data-table'


const props = withDefaults(defineProps<{
    apiSet: ApiSetInfo<T>
    records?: T[]
    obpm?: boolean
    routeKey?: string
    operationKeys?: OperationKeyType[]
}>(), {
    obpm: false,
    routeKey: 'modules',
    operationKeys: () => [
        { key: 'poster', checked: false },
        { key: 'detail', checked: true },
        { key: "edit", checked: true },
        { key: "export", checked: false },
        { key: "running", checked: true },
        { key: "destroy", checked: false },
    ]
})
const { obpm, routeKey, apiSet } = props

const tableKey = ref(1)
const checkedRowKeys = ref<number[]>([])
const showSelectionColumn = ref(false)

//== 数据表列和操作按钮 ==//

const { column: operColumn, posterData: activePosterRef, posterImgId } = useOperationColumn(true, props.operationKeys, { obpm, routeKey, apiSet })
const { column: nameColumn } = useNameColumn<T>({ routeKey, poster: { enable: true, active: activePosterRef! } })

const columns = computed(() => {
    const _customs: DataTableColumn<T>[] = [{
        title: '可视化',
        key: 'charts',
        render: row => {
            const charts = uniqBy(row.bindings.map(r => r.chart), 'id')
            const target = window.biosConf.site.defaultTarget
            const vnodes = charts.map(x => h('a', { href: `/charts/${x.id}`, target }, x.name))
            return h('div', { class: 'fy-l' }, vnodes)
        },
    }]
    const _columns: DataTableColumn<T>[] = [
        getIdColumn(),
        nameColumn,
        ..._customs,
        getCreatedByColumn(),
        getCreatedAtColumn(),
        getUpdatedByColumn(),
        getUpdatedAtColumn(),
    ]
    if (showSelectionColumn.value) {
        _columns.unshift({ type: 'selection' })
    }
    _columns.push(operColumn.value)
    return _columns
})
</script>

<template>
    <ModelDataTable v-model:checked-row-keys="checkedRowKeys" v-model:show-selection-column="showSelectionColumn"
        :table-key="tableKey" :route-key="routeKey" :records="records ?? []" :columns="columns">
        <template #poster-modal>
            <PosterModal :data="activePosterRef!" :view-options="{ imgId: posterImgId! }"
                :edit-options="{ upload: (r, f) => apiSet.uploadPoster(r.id, f) }" />
        </template>
    </ModelDataTable>
</template>
