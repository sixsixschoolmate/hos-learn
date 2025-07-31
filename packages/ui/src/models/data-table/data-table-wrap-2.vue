<script setup lang="ts" generic="T extends BModule">
// 这是一个中间组件，目的是简化具体资源对 ModelDataTable 组件的调用
import { computed, ref } from 'vue'
import type { DataTableColumn } from 'naive-ui'
import { computedRef } from '@bios/utils/vue'
import type { ApiSetInfo } from '@bios/interfaces/apiset'
import { useNameColumn, getIdColumn, getCreatedAtColumn, getCreatedByColumn, getUpdatedAtColumn, getUpdatedByColumn } from './use-columns'
import { useOperationColumn, type OperationItem, type OperationKeyType } from './use-operation-column'
import ModelDataTable from './data-table.vue'
import PosterModal from './poster-modal.vue'
import { batchOperateHelper } from './utils'


const props = defineProps<{
  apiSet: ApiSetInfo<T>
  records?: T[]
  obpm: boolean
  routeKey: string
  operationKeys: OperationKeyType[]
  extraColumns?: () => DataTableColumn<T>[]
}>()
const { obpm, routeKey, apiSet, operationKeys } = props
const emit = defineEmits<{
  (e: "update:operation-keys", _1: OperationItem[]): void,
}>()

const records = computedRef(() => props.records)

/** 启用 poster 按钮时，此RV用于修改海报后刷新表格的显示 */
const tableKeyRef = ref(1)

/** 通过复选框列选择的资源 */
const checkedRowKeys = ref<number[]>([])

/** 是否显示复选框列 */
const showSelectionColumn = useLocalStorage("bios-module-list-show-selection-column", false)

//== 数据表列和操作按钮 ==//

// 启用 poster 时，activePosterRef, posterImgId 才有值
const { column: operColumn, checked, posterData: activePosterRef, posterImgId } =
  useOperationColumn(true, operationKeys,
    {
      obpm, routeKey, apiSet, tableKeyRef,
      onDestroySuccess: (row: T) => {
        records.value = records.value?.filter(d => d.id !== row.id)
      }
    }
  )

// 操作列按钮的 checked 状态变更时同步给父组件的 operationKeys
watch(checked, vs => emit("update:operation-keys",
  operationKeys.map(d => {
    const key = typeof d === 'string' ? d : d.key
    return { key, checked: vs.includes(key) }
  })))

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

const exportRecords = async (pks: number[]) => {
  const { failed } = await batchOperateHelper('导出', pks, async pk => {
    try {
      await apiSet.export(pk)
      return true
    } catch (e) { return false }
  })
  checkedRowKeys.value = failed
}
const destroyRecords = async (pks: number[]) => {
  const { success, failed } = await batchOperateHelper('删除', pks, async pk => {
    try { return await apiSet.destroy(pk) }
    catch (e) { return false }
  })
  records.value = records.value?.filter(r => !success.includes(r.id))
  checkedRowKeys.value = failed
}
</script>

<template>
  <ModelDataTable v-model:checked-row-keys="checkedRowKeys" v-model:show-selection-column="showSelectionColumn"
    :table-key="tableKeyRef" :route-key="routeKey" :records="records ?? []" :columns="columns"
    @export-records="exportRecords" @destroy-records="destroyRecords">
    <template #poster-modal>
      <PosterModal :data="activePosterRef!" :view-options="{ imgId: posterImgId! }"
        :edit-options="{ upload: (r, f) => apiSet.uploadPoster(r.id, f) }" />
    </template>
  </ModelDataTable>
</template>
