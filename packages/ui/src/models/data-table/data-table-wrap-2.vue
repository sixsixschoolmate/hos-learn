<script setup lang="ts" generic="T extends BDataModel">
// 这是一个中间组件，目的是简化具体资源对 ModelDataTable 组件的调用
import { computed, ref } from 'vue'
import type { DataTableColumn } from 'naive-ui'
import { computedRef } from '@bios/utils/vue'
import { useNameColumn, getIdColumn, getCreatedAtColumn, getCreatedByColumn, getUpdatedAtColumn, getUpdatedByColumn } from './use-columns'
import { useOperationColumn, type OperationItem, type OperationKeyType } from './use-operation-column'
import ModelDataTable, { type ExtraOption } from './data-table.vue'
import PosterModal from './poster-modal.vue'
import { batchOperateHelper, useShowSelectionColumn } from './utils'

const props = withDefaults(
  defineProps<{
    api: ApiType<T>
    bcKey: BreadCrumbKey
    records?: T[]
    obpm?: boolean
    operationKeys?: OperationKeyType[]
    extraColumns?: () => DataTableColumn<T>[]
    extraOptions?: ExtraOption<T>
  }>(),
  {
    obpm: false,
    operationKeys: () => [],
  }
)
const emit = defineEmits<{ (e: 'update:operation-keys', _1: OperationItem[]): void }>()
const { obpm, api, operationKeys } = props
const bc = BIOS.getBreadCrumbData(props.bcKey)

const { enableNameColumn, enableOperationColumn } = Object.assign(
  {
    enableNameColumn: true,
    enableOperationColumn: true,
  },
  props.extraOptions ?? {}
)

const records = computedRef(() => props.records)
const enablePoster = operationKeys.map(v => (typeof v === 'string' ? v : v.key)).includes('poster')

/** 启用 poster 按钮时，此RV用于修改海报后刷新表格的显示 */
const tableKeyRef = ref(1)

/** 通过复选框列选择的资源 */
const checkedRowKeys = ref<number[]>([])

/** 是否显示复选框列 */
const showSelectionColumn = useShowSelectionColumn(bc.skey)

//== 数据表列和操作按钮 ==//

// 启用 poster 时，activePosterRef, posterImgId 才有值
const {
  column: operColumn,
  checked,
  posterData: activePosterRef,
  posterImgId,
} = useOperationColumn(true, operationKeys, {
  obpm,
  ckey: bc.ckey,
  api,
  tableKeyRef,
  onDestroySuccess: (row: T) => {
    records.value = records.value?.filter(d => d.id !== row.id)
  },
})

// 操作列按钮的 checked 状态变更时同步给父组件的 operationKeys
watch(checked, vs =>
  emit(
    'update:operation-keys',
    operationKeys.map(d => {
      const key = typeof d === 'string' ? d : d.key
      return { key, checked: vs.includes(key) }
    })
  )
)

const { column: nameColumn } = useNameColumn<T>({ ckey: bc.ckey, poster: { enable: enablePoster, active: activePosterRef! } })

const columns = computed(() => {
  const columnList: DataTableColumn<T>[] = [getIdColumn()]
  if (enableNameColumn) columnList.push(nameColumn)
  columnList.push(...(props.extraColumns ? props.extraColumns() : []))
  columnList.push(getCreatedByColumn(), getCreatedAtColumn(), getUpdatedByColumn(), getUpdatedAtColumn())
  if (showSelectionColumn.value) columnList.unshift({ type: 'selection' })
  if (enableOperationColumn) columnList.push(operColumn.value)
  return columnList
})

const exportRecords = async (pks: number[]) => {
  const { failed } = await batchOperateHelper('导出', pks, async pk => {
    try {
      await api.export(pk)
      return true
    } catch (e) {
      return false
    }
  })
  checkedRowKeys.value = failed
}
const destroyRecords = async (pks: number[]) => {
  const { success, failed } = await batchOperateHelper('删除', pks, async pk => {
    try {
      return await api.destroy(pk)
    } catch (e) {
      return false
    }
  })
  records.value = records.value?.filter(r => !success.includes(r.id))
  checkedRowKeys.value = failed
}
</script>

<template>
  <ModelDataTable
    v-model:checked-row-keys="checkedRowKeys"
    v-model:show-selection-column="showSelectionColumn"
    :table-key="tableKeyRef"
    :bc-key="bcKey"
    :records="records ?? []"
    :columns="columns"
    v-bind="extraOptions"
    @export-records="exportRecords"
    @destroy-records="destroyRecords"
  >
    <template v-if="enablePoster" #poster-modal>
      <PosterModal :data="activePosterRef!" :view-options="{ imgId: posterImgId! }" :edit-options="{ upload: (r, f) => api.uploadPoster(r.id, f) }" />
    </template>
    <template #custom-actions>
      <slot name="custom-actions"></slot>
    </template>
  </ModelDataTable>
</template>
