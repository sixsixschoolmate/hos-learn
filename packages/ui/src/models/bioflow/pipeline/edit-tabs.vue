<script setup lang="ts">
import { DataEditTabs, type OnSaveOptions } from '../../data-edit'
import XGraphEditor from './xgraph-editor/index.vue'
import BaseEditor from './base-editor.vue'


const props = defineProps<{
  api: ApiType<BPipeline>;
  pipeline: BPipeline;
  modules: BModule[];
  tags: BDataTag[];
}>()

const origin = cloneDeep(props.pipeline)
const pipeline = ref(cloneDeep(props.pipeline))

const baseRef = ref()
const stepsRef = ref()
const refs = { base: baseRef, steps: stepsRef }

const onSave = async ({ tab, delta }: OnSaveOptions) => {
  const xref = get(refs, tab)
  const data = await delta(xref, origin)
  if (data) {
    const res = await BIOS.await(() => props.api.update(pipeline.value.id, data))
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
    <n-tab-pane name="steps" tab="Step DiGraph" display-directive="show">
      <XGraphEditor ref="stepsRef" action="edit" :pipeline="pipeline" :modules="modules" />
    </n-tab-pane>
    <n-tab-pane name="reports" tab="Report Templates" display-directive="show"></n-tab-pane>
    <template #suffix="{ tabKey }">
      <template v-if="tabKey === 'steps'">
        <div id="teleport-pipeline-xgraph-editor-operations"></div>
      </template>
    </template>
  </DataEditTabs>
</template>
