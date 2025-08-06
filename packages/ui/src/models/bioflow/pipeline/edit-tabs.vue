<script setup lang="ts">
import { DataEditTabs, type OnSaveOptions } from '../../data-edit'
import BaseEditor from './base-editor.vue'

const props = defineProps<{
  record: BPipeline;
  tags: BDataTag[];
  api: ApiType<BPipeline>;
}>()

const origin = cloneDeep(props.record)
const record = ref(cloneDeep(props.record))

const baseRef = ref()
const refs = { base: baseRef }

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
  <DataEditTabs bc-key='PIPELINE' @save="onSave">
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <BaseEditor ref="baseRef" mode="edit" :record="record" :tag-options="tags" />
    </n-tab-pane>
  </DataEditTabs>
</template>
