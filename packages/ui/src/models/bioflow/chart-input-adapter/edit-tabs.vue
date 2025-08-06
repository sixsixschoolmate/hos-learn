<script setup lang="ts">
import { DataEditTabs, DataCodeEditor, type OnSaveOptions } from '../../data-edit'
import BaseEditor from './base-editor.vue'

const props = defineProps<{
  record: BChartInputAdapter;
  tags: BDataTag[];
  api: ApiType<BChartInputAdapter>;
}>()

const origin = cloneDeep(props.record)
const record = ref(cloneDeep(props.record))

const baseRef = ref()
const codeRef = ref()
const refs = { base: baseRef, code: codeRef }

const onSave = async ({ tab, delta }: OnSaveOptions) => {
  const xref = get(refs, tab)
  const data = await delta(xref, origin)
  if (data) {
    const res = await BIOS.await(() => props.api.update(record.value.id, data))
    BIOS.$message.success("保存成功")
    Object.assign(origin, res)
    record.value = res
  }
}
</script>

<template>
  <DataEditTabs bc-key='CHART_INPUT_ADAPTER' @save="onSave">
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <BaseEditor ref="baseRef" mode="edit" :record="record" :tag-options="tags" />
    </n-tab-pane>
    <n-tab-pane name="code" tab="脚本内容" display-directive="show">
      <DataCodeEditor ref="codeRef" name="sourcecode" :value="record.sourcecode" language="python" />
    </n-tab-pane>
  </DataEditTabs>
</template>
