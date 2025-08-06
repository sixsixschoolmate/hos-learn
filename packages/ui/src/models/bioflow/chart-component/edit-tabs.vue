<script setup lang="ts">
import { DataEditTabs, DataCodeEditor, type OnSaveOptions } from '../../data-edit'
import BaseEditor from './base-editor.vue'

const props = defineProps<{
  record: BChartComponent;
  tags: BDataTag[];
  api: ApiType<BChartComponent>;
}>()

const origin = cloneDeep(props.record)
const record = ref(cloneDeep(props.record))

const baseRef = ref()
const codeRef = ref()
const scriptRef = ref()
const templateRef = ref()
const editorRef = ref()
const refs = { base: baseRef, code: codeRef, script: scriptRef, template: templateRef, editor: editorRef }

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
  <DataEditTabs bc-key="CHART_COMPONENT" @save="onSave">
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <BaseEditor ref="baseRef" mode="edit" :record="record" :tag-options="tags" />
    </n-tab-pane>
    <n-tab-pane name="script" tab="可视化组件主类(class)" display-directive="show">
      <DataCodeEditor ref="scriptRef" name="script" :value="record.script" />
    </n-tab-pane>
    <n-tab-pane name="template" tab="可视化组件模板(template)" display-directive="show">
      <DataCodeEditor ref="templateRef" name="template" :value="record.template" language="bvt" />
    </n-tab-pane>
    <n-tab-pane name="editor" tab="预设交互式菜单(settings)" display-directive="show">
      <DataCodeEditor ref="editorRef" name="editor" :value="record.editor" />
    </n-tab-pane>
  </DataEditTabs>
</template>
