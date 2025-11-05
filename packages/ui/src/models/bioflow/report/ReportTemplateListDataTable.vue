<script setup lang="ts">
import { getProvidedFor } from '@bios/utils/vue'
import { ModelDataTableWrap2, useCacheInstanceOperationList, type ModelDataTableExtraOption } from '../../data-table'

const getProvided = getProvidedFor('ReportTemplateListDataTable')
const reportTemplateApi = getProvided<ApiType<BReportTemplate>>('reportTemplateApi')

interface Props {
  data: BReportTemplate[]
  mode: 'view' | 'edit'
  module: BModule
}
const props = defineProps<Props>()
const editable = props.mode === 'edit'

const operationKeys = useCacheInstanceOperationList('reporttemplate', [
  { key: 'edit', checked: true },
  // { key: 'export', checked: false },
  { key: 'destroy', checked: false },
])
const extraColumns = () => []

const extraOptions: ModelDataTableExtraOption<BReportTemplate> = {
  enableNameColumn: false,
  enableOperationColumn: editable,
  enableSelectionColumn: editable,
  enableCreateButton: editable,
  enableImportButton: false,
  enableKeywordFilter: true,
  keywordFilterOptions: {
    template: r => r.name,
    placeholder: '搜索名称',
    ignoreCase: true,
  },
  onCreateButtonClick: () => BIOS.open({ name: '/modules/[pk].reports.create', params: { pk: props.module.id } }),
}
</script>

<template>
  <ModelDataTableWrap2
    bc-key="REPORT_TEMPLATE"
    :api="reportTemplateApi"
    :records="data"
    :obpm="false"
    v-model:operation-keys="operationKeys"
    :extra-columns="extraColumns"
    :extra-options="extraOptions"
  />
</template>
