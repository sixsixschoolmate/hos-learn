<script setup lang="ts" generic="T extends BfModule">
import { uniqBy } from 'lodash'
import { computed, h, ref } from 'vue'
import { raise } from '@bios/utils/exjs'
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
    usePosterButton,
    useDetailButton,
    useEditButton,
    useExportButton,
    useDestroyButton,
    useRunningButton,
    type DataTableColumn,
} from '../model-table'
import type { BaseModel } from '@bios/interfaces/models'

export type BfModule = BaseModel & { bindings: { chart: { id: number; name: string } }[] }

const props = withDefaults(defineProps<{
    apiSet: Partial<ApiSetInfo<T>>
    records: T[]
    obpm?: boolean
    routeKey?: string
}>(), {
    obpm: false,
    routeKey: 'modules',
})
const { obpm, routeKey, apiSet } = props
const _f = (..._1: LeftArgs) => raise("api not provided")

const tableKey = ref(1)
const checkedRowKeys = ref<number[]>([])
const showSelectionColumn = ref(false)

//== 数据表列和操作按钮 ==//

const { config: configPoster, data: activePosterRef, elementId: posterImgId } = usePosterButton<T>(true, obpm)
const { config: configDetail } = useDetailButton(true, obpm, { routeKey })
const { config: configedit } = useEditButton(true, obpm, { routeKey })
const { config: configExport } = useExportButton(true, obpm, { confirm: r => (apiSet.export ?? _f)(r.id) })
const { config: configDestroy } = useDestroyButton(true, obpm, { confirm: r => (apiSet.destroy ?? _f)(r.id) })
const { config: configRunning } = useRunningButton(true, obpm, { routeKey })

const { column: nameColumn } = useNameColumn<T>({ routeKey, poster: { enable: true, active: activePosterRef } })
const { column: operColumn } = useOperationColumn({
    checkable: true,
    items: [
        configPoster({ tableKeyRef: tableKey }),
        configDetail(),
        configedit(),
        configExport(),
        configRunning(),
        configDestroy(),
    ]
})

const columns = computed(() => {
    const _customs: DataTableColumn<T>[] = [{
        title: '可视化',
        key: 'charts',
        render: row => {
            const charts = uniqBy(row.bindings.map(r => r.chart), 'id')
            const vnodes = charts.map(x => h('a', { href: `/charts/${x.id}`, target: '_blank' }, x.name))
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
            <PosterModal :data="activePosterRef" :view-options="{ imgId: posterImgId }"
                :edit-options="{ upload: (r, f) => (apiSet.uploadPoster ?? _f)(r.id, f) }" />
        </template>
    </ModelDataTable>
</template>
