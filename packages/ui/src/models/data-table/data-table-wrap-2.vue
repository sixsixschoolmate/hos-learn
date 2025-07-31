<script setup lang="ts" generic="T extends BModule">
// 这是一个中间组件，目的是简化具体资源对 ModelDataTable 组件的调用
import { computed, ref } from 'vue'
import type { DataTableColumn } from 'naive-ui'
import type { ApiSetInfo } from '@bios/interfaces/apiset'
import { useNameColumn, getIdColumn, getCreatedAtColumn, getCreatedByColumn, getUpdatedAtColumn, getUpdatedByColumn } from './use-columns'
import { useOperationColumn, type OperationKeyType } from './use-operation-column'
import ModelDataTable from './data-table.vue'
import PosterModal from './poster-modal.vue'

const props = defineProps<{
  apiSet: ApiSetInfo<T>
  records?: T[]
  obpm: boolean
  routeKey: string
  operationKeys: OperationKeyType[]
  extraColumns?: () => DataTableColumn<T>[]
}>()
const { obpm, routeKey, apiSet, operationKeys } = props

/** 启用 poster 按钮时，此RV用于修改海报后刷新表格的显示 */
const tableKey = ref(1)

/** 通过复选框列选择的资源 */
const checkedRowKeys = ref<number[]>([])

/** 是否显示复选框列 */
const showSelectionColumn = ref(false)

//== 数据表列和操作按钮 ==//

// 启用 poster 时，activePosterRef, posterImgId 才有值
const { column: operColumn, posterData: activePosterRef, posterImgId } = useOperationColumn(
  true, operationKeys, { obpm, routeKey, apiSet, tableKeyRef: tableKey }
)

const { column: nameColumn } = useNameColumn<T>({ routeKey, poster: { enable: true, active: activePosterRef! } })

const columns = computed(() => {
  const customs = props.extraColumns ? props.extraColumns() : []
  const cols: DataTableColumn<T>[] = [
    getIdColumn(),
    nameColumn,
    ...customs,
    getCreatedByColumn(),
    getCreatedAtColumn(),
    getUpdatedByColumn(),
    getUpdatedAtColumn(),
  ]
  if (showSelectionColumn.value) {
    cols.unshift({ type: 'selection' })
  }
  cols.push(operColumn.value)
  return cols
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
