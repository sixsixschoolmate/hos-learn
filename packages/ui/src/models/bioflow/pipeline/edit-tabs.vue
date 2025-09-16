<script setup lang="ts">
import { DataEditTabs, type OnSaveOptions } from '../../data-edit'
import BaseEditor from './base-editor.vue'
import { X6Editor } from './x6-editor'


const props = defineProps<{
  api: ApiType<BPipelineDownload>;
  pipeline: BPipelineUpload;
  modules: BModule[];
  tags: BDataTag[];
}>()

const origin = cloneDeep(props.pipeline)
const pipeline = ref(cloneDeep(props.pipeline))
const guid = 'PipelineSteps-' + props.pipeline.uuid

const baseRef = ref()
const stepsRef = ref()
const refs = { base: baseRef, steps: stepsRef }

const onSave = async ({ tab, delta }: OnSaveOptions) => {
  const xref = get(refs, tab)
  const data = await delta(xref, origin)
  if (data) {
    const res = await BIOS.await(() => props.api.update(pipeline.value.id!, data))
    BIOS.$message.success("保存成功")
    Object.assign(origin, res)
    pipeline.value = res
  }
}
</script>

<template>
  <DataEditTabs bc-key='PIPELINE' @save="onSave">
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <BaseEditor ref="baseRef" mode="edit" :record="pipeline" :tag-options="tags" />
    </n-tab-pane>
    <n-tab-pane name="steps" tab="步骤管理" display-directive="show">
      <X6Editor ref="stepsRef" :pipeline="pipeline" :modules="modules" :guid="guid"
        :control-options="{ disableOperationContainer: true }" />
    </n-tab-pane>
    <n-tab-pane name="reports" tab="报告模板管理" display-directive="show"></n-tab-pane>
    <template #suffix="{ tabKey }">
      <div v-show="tabKey === 'steps'" :id="`${guid}-OperationContainer`"></div>
    </template>
  </DataEditTabs>
</template>
