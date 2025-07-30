<script setup lang="ts">
import { uniqBy } from 'lodash'
import { moduleApi } from '@/api'
import {
  ModelDataTable,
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
} from '@bios/ui/data-model'

const obpm = true
const routeKey = 'modules'

const tableKey = ref(1)
const checkedRowKeys = ref<number[]>([])
const showSelectionColumn = ref(false)

//== 数据表列和操作按钮 ==//

const { config: configPoster, data: activePosterRef, elementId: posterImgId, fix: fixPosterModal } = usePosterButton<BModule>(true, obpm)
const { config: configDetail } = useDetailButton(true, obpm, { routeKey })
const { config: configedit } = useEditButton(true, obpm, { routeKey })
const { config: configExport } = useExportButton(true, obpm, { confirm: row => moduleApi.exportInstance(row.id) })
const { config: configDestroy } = useDestroyButton(true, obpm, { confirm: row => moduleApi.destroy(row.id) })
const { config: configRunning } = useRunningButton(true, obpm, { routeKey })

const { column: nameColumn } = useNameColumn({
  routeKey,
  poster: {
    enable: true,
    active: activePosterRef,
    afterActive: () => nextTick(fixPosterModal)
  }
})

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
  const _customs: DataTableColumn<BModule>[] = [{
    title: '可视化',
    key: 'charts',
    render: row => {
      const charts = uniqBy(row.bindings.map(r => r.chart), 'id')
      const vnodes = charts.map(x => h('a', { href: `/charts/${x.id}`, target: '_blank' }, x.name))
      return h('div', { class: 'fy-l' }, vnodes)
    },
  }]
  const _columns: DataTableColumn<BModule>[] = [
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

//== 请求资源数据 ==//

const { data: records } = useRequest(moduleApi.list)
window.biosNavi.list(routeKey)
</script>

<template>
  <ModelDataTable v-model:checked-row-keys="checkedRowKeys" v-model:show-selection-column="showSelectionColumn"
    :table-key="tableKey" :route-key="routeKey" :records="records ?? []" :columns="columns">
    <template #poster-modal>
      <Teleport to="body">
        <n-modal v-model:show="activePosterRef.show" closable>
          <img :id="posterImgId" :src="activePosterRef.src" :height="800" />
        </n-modal>
      </Teleport>
    </template>
  </ModelDataTable>
</template>
