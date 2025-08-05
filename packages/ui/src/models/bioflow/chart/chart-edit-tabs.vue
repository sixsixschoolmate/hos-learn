<script setup lang="ts">
import { get, pick } from 'lodash'
import { onKeyStroke } from '@vueuse/core'
import { BrTooltip } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'
import { hashableTabRef } from '@bios/utils/vue'
import ChartBaseEditor from './components/chart-base-editor.vue'
import ChartFileKeyEditor from './components/chart-file-key-editor.vue'
import { DemoDataManager } from './demo-data-manager'
import OvizChartCoder from './coder/oviz-chart-coder.vue'
import VueChartCoder from './coder/vue-chart-coder.vue'

const props = defineProps<{
  record: BChart;
  tags: BDataTag[];
  api: ApiType<BChart>;
}>()

const origin = cloneDeep(props.record)
const record = ref(cloneDeep(props.record))
const tabValue = hashableTabRef('base', 'bios-chart-edit-active-tab')
if (tabValue.value === 'coder' && props.record.category === 'vue') { tabValue.reset() }


const baseRef = ref()
const fkRef = ref()
const demoRef = ref()
const coderRef = ref()
const refs = { base: baseRef, filekeys: fkRef, demodata: demoRef, coder: coderRef }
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

// DemoDataManager.FileDetailButton组件弹出文本编辑框时不触发按键保存
const showDemoFileModal = ref(false)
onKeyStroke('s', e => {
  if ((e.ctrlKey || e.metaKey) && !showDemoFileModal.value) {
    e.preventDefault()
    save()
  }
})
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <ChartBaseEditor ref="baseRef" :record="record" :tagOptions="props.tags" />
    </n-tab-pane>
    <n-tab-pane name="filekeys" tab="输入接口" display-directive="show">
      <ChartFileKeyEditor ref="fkRef" :value="record.filekeys" />
    </n-tab-pane>
    <n-tab-pane name="demodata" tab="示例数据集" display-directive="show">
      <DemoDataManager ref="demoRef" :chart="record" v-model:show-file-modal="showDemoFileModal" />
    </n-tab-pane>
    <n-tab-pane name="coder" tab="绘图代码" display-directive="show">
      <template v-if="record.category === 'default'">
        <OvizChartCoder ref="coderRef" :chart="record" />
      </template>
      <template v-else-if="record.category === 'vue'">
        <VueChartCoder ref="coderRef" :chart="record" />
      </template>
    </n-tab-pane>
    <template v-if="tabValue !== 'containers'" #suffix>
      <BrTooltip content="支持 Ctrl/Cmd + S 保存当前修改">
        <n-button type="primary" class="w-80px" @click="save">保存</n-button>
      </BrTooltip>
    </template>
  </n-tabs>
</template>
