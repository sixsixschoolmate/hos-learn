<script setup lang="ts">
// 适用于展示【模块】资源的数据表，除表格外还包含顶部标签列表、搜索栏和功能按钮。
import { NButton, type DataTableColumn } from 'naive-ui'
import { BrTooltip } from '@bios/ui-br'
import { computedRef } from '@bios/utils/vue'
import { IError, ISuccess, ILoading } from '@bios/ui-br/iconset1'
import { ModelDataTableWrap2, useCacheInstanceOperationList, type OperationKeyType, type ModelDataTableExtraOption } from '../../data-table'

type M = BModuleContainer

const props = withDefaults(
  defineProps<{
    module: BModule
    editable?: boolean
    api: ApiType<M>
    records?: M[]
    obpm?: boolean
    operationKeys?: OperationKeyType[]
    /** 默认容器列 */
    defaultContainerColumn?: DataTableColumn<M>
  }>(),
  {
    editable: false,
    obpm: false,
  }
)
const { editable } = props
const images = computedRef(() => props.records ?? [])

/** 每个资源的错误日志 */
const errors = ref<SSRecord>({})

const getDetailStatus = (_: M) => {}
const extraColumns = () => {
  const columns: DataTableColumn<M>[] = [
    { title: '镜像名称', key: 'name', titleAlign: 'center', width: 300, resizable: true },
    { title: '镜像源', key: 'source', align: 'center', width: 120, resizable: true, sorter: true },
    {
      title: '就绪',
      key: 'is_ready',
      align: 'center',
      width: 70,
      resizable: true,
      sorter: true,
      render: row => {
        const iStyle = (color?: string) => ({ width: '1.5rem', height: '1.5rem', color })
        if (row.is_ready) {
          return h(ISuccess, iStyle('green'))
        } else if (errors.value[row.id]) {
          return h(BrTooltip, { content: errors.value[row.id] }, () => h(IError, iStyle('red')))
        } else {
          return h(NButton, { text: true, onClick: () => getDetailStatus(row) }, () => h(ILoading, iStyle()))
        }
      },
    },
    { title: '大小', key: 'size_h', align: 'right', width: 85, resizable: true, sorter: (x, y) => x.size - y.size },
  ]
  if (props.defaultContainerColumn) columns.push(props.defaultContainerColumn)
  return columns
}

const extraOptions: ModelDataTableExtraOption<M> = {
  enableNameColumn: false,
  enableOperationColumn: editable,
  enableSelectionColumn: editable,
  enableCreateButton: editable,
  enableImportButton: editable,
  enableKeywordFilter: true,
  keywordFilterOptions: {
    template: r => r.name,
    placeholder: '搜索名称',
    ignoreCase: true,
  },
  onCreateButtonClick: () => BIOS.open({ name: '/modules/[pk].containers.create', params: { pk: props.module.id } }),
  onImportButtonClick: () => BIOS.open({ name: '/modules/[pk].containers.import', params: { pk: props.module.id } }),
}

const operationKeys = useCacheInstanceOperationList(
  'modulecontainer',
  props.operationKeys ?? [
    { key: 'edit', checked: true },
    { key: 'export', checked: false },
    { key: 'destroy', checked: false },
  ]
)

// 计算未准备好的镜像
const unreadyImageIdList = computed(() => images.value.filter(d => !d.is_ready).map(d => d.id))
useRequest(
  async () => {
    if (unreadyImageIdList.value.length === 0) return
    const id__in = unreadyImageIdList.value.join(',')
    const latestImageList = await props.api.list({ refresh: true, id__in })
    const prevImageDict = Object.fromEntries(images.value.map(d => [d.id, d]))
    latestImageList.forEach(image => {
      prevImageDict[image.id] = image
    })
  },
  { pollingInterval: 1000, pollingWhenHidden: false }
)
</script>

<template>
  <ModelDataTableWrap2
    bc-key="MODULE_CONTAINER"
    :api="api"
    :records="images"
    :obpm="obpm"
    v-model:operation-keys="operationKeys"
    :extra-columns="extraColumns"
    :extra-options="extraOptions"
  />
</template>
