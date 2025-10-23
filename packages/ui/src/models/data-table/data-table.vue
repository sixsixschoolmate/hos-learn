<script setup lang="ts" generic="T extends BDataModel">
import { NCollapseTransition, NTag, NButton, NDivider, NDataTable, type DataTableColumn } from 'naive-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { BrTooltip } from '@bios/ui-br'
import { computedRef } from '@bios/utils/vue'
import { useTagFilter, useKeywordFilter, type KeywordFilterOption } from './use-filters'

export type ExtraOption<T> = {
  /** 启用数据标签搜索功能 (default: true) */
  enableTagFilter?: boolean
  /** 启用资源多选功能 (default: true) */
  enableSelectionColumn?: boolean
  /** 启用资源多选功能时，允许导出多个资源 (default: true) */
  enableMultiExport?: boolean
  /** 启用资源多选功能时，允许删除多个资源 (default: true) */
  enableMultiDestroy?: boolean
  /** 启用文本搜索功能 (default: true) */
  enableKeywordFilter?: boolean
  /** 启用文本搜索功能时，配置文本搜索过滤器 */
  keywordFilterOptions?: KeywordFilterOption<T>
  /** 允许创建新的资源 (default: true) */
  enableCreateButton?: boolean
  /** 启用数据实例导入功能 (default: true) */
  enableImportButton?: boolean
  /** 点击创建按钮触发自定义事件 */
  onCreateButtonClick?: () => void
  /** 点击导入按钮触发自定义事件 */
  onImportButtonClick?: () => void

  // 下面这几个配置本组件用不到
  /** 是否启用名称列 */
  enableNameColumn?: boolean
  /** 是否启用操作列 */
  enableOperationColumn?: boolean
}

type Props = {
  /** 数据实例列表总是由外部提供 */
  records: T[]
  /** 表格列的配置 */
  columns: DataTableColumn<T>[]
  /** 数据模型的路由关键词 */
  bcKey: BreadCrumbKey
  /** 给 NDataTable 组件指定 key 强制刷新 */
  tableKey?: number
  /** model: 通过复选框选中的资源（ID列表） */
  checkedRowKeys?: number[]
  /** model: 是否显示复选框列 */
  showSelectionColumn?: boolean
} & ExtraOption<T>

const router = useRouter()
const props = withDefaults(
  defineProps<Props>(),
  {
    tableKey: 0,
    showSelectionColumn: false,
    enableTagFilter: true,
    enableSelectionColumn: true,
    enableMultiExport: true,
    enableMultiDestroy: true,
    enableKeywordFilter: true,
    enableCreateButton: true,
    enableImportButton: true,
  }
)
const records = computedRef(() => props.records)
const emit = defineEmits<{
  (e: 'update:checked-row-keys', _1: number[]): void,
  (e: 'update:show-selection-column', _1: boolean): void,
  (e: 'export-records', _1: number[]): void,
  (e: 'destroy-records', _1: number[]): void,
}>()

const bc = BIOS.getBreadCrumbData(props.bcKey)

// 标签过滤器 & 搜索过滤器
const { updateKeyword, filterOnKeyword } = useKeywordFilter(props.keywordFilterOptions)
const { isTagFilterShown, activeTagIndex, tagOptions, filterOnTag } = useTagFilter(records, bc.skey)

const exportRecords = () => emit('export-records', props.checkedRowKeys ?? [])
const destroyRecords = () => emit('destroy-records', props.checkedRowKeys ?? [])

/** 最终展示的资源 */
const shownRecords = computed(() => {
  let seqs = [...records.value]
  if (props.enableTagFilter)
    seqs = filterOnTag(seqs)
  if (props.enableKeywordFilter)
    seqs = filterOnKeyword(seqs)
  return seqs
})

const columns = computed(() => {
  let _columns = [...props.columns]
  if (!props.enableSelectionColumn) {
    _columns = _columns.filter(d => d.type != 'selection')
  }
  return _columns
})
</script>

<template>
  <div name="header" class="fx-b items-end">

    <div name="header-taglist">
      <template v-if="enableTagFilter">
        <n-collapse-transition :show="isTagFilterShown">
          <div class="fx-l sx-1 mb-2 flex-wrap">
            <div></div>
            <template v-for="(tag, index) in tagOptions" :key="tag.value">
              <n-tag checkable :checked="index === activeTagIndex" @click="activeTagIndex = index">
                {{ tag.label }}
              </n-tag>
            </template>
          </div>
        </n-collapse-transition>
        <n-button text class="ml-12px text-12px text-gray-500" @click="isTagFilterShown = !isTagFilterShown">
          <i-carbon-touch-1-down class="h-14px" />
          {{ isTagFilterShown ? '隐藏' : '展开' }}标签
        </n-button>
      </template>
      <template v-if="enableSelectionColumn">
        <n-button text class="ml-12px text-12px text-gray-500"
          @click="emit('update:show-selection-column', !showSelectionColumn)">
          <i-ri-checkbox-line class="h-14px" />
          {{ showSelectionColumn ? '隐藏' : '显示' }}多选
        </n-button>
      </template>
    </div>

    <div name="header-actions" class="fx-l sx-2">

      <!-- 批量操作按钮组 -->
      <template v-if="enableSelectionColumn">
        <div v-show="showSelectionColumn && checkedRowKeys?.length" class="fx-l sx-2">
          <div class="text-nowrap">已选择 {{ checkedRowKeys?.length }}</div>
          <n-button-group size="small">
            <!-- 批量导出 -->
            <template v-if="enableMultiExport">
              <n-button type="success" size="small" @click="exportRecords">
                <i-clarity-export-line />
                导出
              </n-button>
            </template>
            <!-- 批量删除 -->
            <template v-if="enableMultiDestroy">
              <n-popconfirm positive-text="确定" negative-text="取消" @positive-click="destroyRecords">
                <template #trigger>
                  <n-button type="error" size="small">
                    <i-material-symbols-delete-outline-rounded />
                    删除
                  </n-button>
                </template>
                确定要删除选中的 {{ checkedRowKeys!.length }} 个资源吗？
              </n-popconfirm>
            </template>
          </n-button-group>
        </div>
      </template>

      <slot name="custom-actions"></slot>

      <!-- 搜索功能 -->
      <template v-if="enableKeywordFilter">
        <n-input clearable size="small" :placeholder="keywordFilterOptions?.placeholder ?? '搜索'"
          @update:value="updateKeyword" />
      </template>

      <!-- 创建功能 -->
      <template v-if="enableCreateButton">
        <BrTooltip content="新建">
          <n-button type="primary" size="small" class="px-1.5"
            @click="props.onCreateButtonClick ? props.onCreateButtonClick() : router.push(`/${bc.ckey}/create`)">
            <i-mdi-add-bold />
          </n-button>
        </BrTooltip>
      </template>

      <!-- 导入实例 -->
      <template v-if="enableImportButton">
        <BrTooltip content="导入">
          <n-button type="primary" size="small" class="px-1.5"
            @click="props.onImportButtonClick ? props.onImportButtonClick() : router.push(`/${bc.ckey}/import`)">
            <i-entypo-upload />
          </n-button>
        </BrTooltip>
      </template>

      <slot name="header-more-buttons"></slot>
    </div>
  </div>

  <n-divider style="margin: 8px 0" />
  <n-data-table :key="String(tableKey)" size="small" :bordered="false" :data="shownRecords" :columns="columns"
    :row-key="(r: T) => r.id" :max-height="850" virtual-scroll :checked-row-keys="checkedRowKeys"
    @update:checked-row-keys="v => emit('update:checked-row-keys', v as number[])" />
  <slot name="poster-modal"></slot>
</template>
