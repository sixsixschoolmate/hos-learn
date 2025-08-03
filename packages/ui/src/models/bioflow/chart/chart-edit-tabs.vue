<script setup lang="ts">
import { get, pick } from 'lodash'
import { diffObjects } from '@bios/utils/exjs'
import { hashableTabRef } from '@bios/utils/vue'
import ChartBaseEditor from './components/chart-base-editor.vue'

const props = defineProps<{
  record: BChart;
  tags: BDataTag[];
  api: ApiType<BChart>;
}>()

const origin = cloneDeep(props.record)
const record = ref(cloneDeep(props.record))
const tabValue = hashableTabRef('intro', 'bios-chart-edit-active-tab')

const baseRef = ref()
const refs = { base: baseRef }
const save = async () => {
  const xref = get(refs, tabValue.value)
  let delta = await xref.value!.getValidatedData()
  if (isEmpty(delta)) return BIOS.$message.info("没有修改内容")
  delta = diffObjects(pick(origin, Object.keys(delta)), delta)
  if (isEmpty(delta)) return BIOS.$message.info("没有修改内容")
  const res = await props.api.update(record.value.id, delta)
  BIOS.$message.success("保存成功")
  Object.assign(origin, res)
  record.value = res
}
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <ChartBaseEditor ref="baseRef" v-model:record="record" :tagOptions="props.tags" />
    </n-tab-pane>
    <n-tab-pane name="filekeys" tab="输入接口" display-directive="show">
    </n-tab-pane>
    <n-tab-pane name="demodata" tab="示例数据集" display-directive="show">
    </n-tab-pane>
    <n-tab-pane name="code" tab="绘图代码" display-directive="show">
    </n-tab-pane>
    <template v-if="tabValue !== 'containers'" #suffix>
      <n-button type="primary" class="w-80px" @click="save">保存</n-button>
    </template>
  </n-tabs>
</template>
