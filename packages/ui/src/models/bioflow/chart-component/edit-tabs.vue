<script setup lang="ts">
import { DataEditTabs, type OnSaveOptions } from '../../data-edit'
import BaseEditor from './base-editor.vue'
// import CodeEditor from './code-editor.vue'

const props = defineProps<{
  record: BChartComponent;
  tags: BDataTag[];
  api: ApiType<BChartComponent>;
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
  <DataEditTabs bc-key="CHART_COMPONENT" @save="onSave">
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <BaseEditor ref="baseRef" mode="edit" :record="record" :tag-options="tags" />
    </n-tab-pane>
    <n-tab-pane name="code" tab="脚本内容" display-directive="show">
      <!-- <CodeEditor ref="codeRef" :value="record.content" /> -->
    </n-tab-pane>
  </DataEditTabs>
</template>
