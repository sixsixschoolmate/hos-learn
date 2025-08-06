<script setup lang="ts">
import { get, pick } from 'lodash'
import { onKeyStroke } from '@vueuse/core'
import { BrTooltip } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'
import { hashableTabRef } from '@bios/utils/vue'
import { DataCodeEditor } from '../../data-edit'
import BaseEditor from './base-editor.vue'

const props = defineProps<{
  record: BChartPreload;
  tags: BDataTag[];
  api: ApiType<BChartPreload>;
}>()

const origin = cloneDeep(props.record)
const record = ref(cloneDeep(props.record))
const tabValue = hashableTabRef('base', 'bios-chart-preload-edit-active-tab')

const baseRef = ref()
const codeRef = ref()
const refs = { base: baseRef, code: codeRef }
const save = async () => {
  const xref = get(refs, tabValue.value)
  let delta = await xref.value!.getValidatedData()
  if (isEmpty(delta)) return BIOS.$message.info("没有修改内容")
  delta = diffObjects(pick(origin, Object.keys(delta)), delta)
  if (isEmpty(delta)) return BIOS.$message.info("没有修改内容")
  const res = await BIOS.await(() => props.api.update(record.value.id, delta))
  BIOS.$message.success("保存成功")
  Object.assign(origin, res)
  record.value = res
}

onKeyStroke('s', e => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault()
    save()
  }
})
</script>

<template>
  <!-- TODO 使用 DataEditTabs 重构 -->
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <BaseEditor ref="baseRef" mode="edit" :record="record" :tag-options="tags" />
    </n-tab-pane>
    <n-tab-pane name="code" tab="脚本内容" display-directive="show">
      <DataCodeEditor ref="codeRef" name="content" :value="record.content" />
    </n-tab-pane>
    <template #suffix>
      <BrTooltip content="支持 Ctrl/Cmd + S 保存当前修改">
        <n-button type="primary" class="w-80px" @click="save">保存</n-button>
      </BrTooltip>
    </template>
  </n-tabs>
</template>
