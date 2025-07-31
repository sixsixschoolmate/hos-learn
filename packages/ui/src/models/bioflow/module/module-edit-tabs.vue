<script setup lang="ts">
import { get } from 'lodash'
import { hashableTabRef } from '@bios/utils/vue'
import { ModuleBaseEditor, ModuleExtraEditor } from './base'
import { ModuleParamEditor } from './param'
import { ModuleOutputEditor } from './output'

const props = defineProps<{ record: BModule; tags: BDataTag[]; api: ApiType<BModule> }>()
const tabValue = hashableTabRef("intro", "bios-module-edit-active-tab")

const baseRef = ref<InstanceType<typeof ModuleBaseEditor>>()
const paramRef = ref<InstanceType<typeof ModuleParamEditor>>()
const outputRef = ref<InstanceType<typeof ModuleOutputEditor>>()
const extraRef = ref<InstanceType<typeof ModuleExtraEditor>>()
const refs = { base: baseRef, params: paramRef, outputs: outputRef, extra: extraRef }

const save = async () => {
  const xref = get(refs, tabValue.value)
  const delta = await xref.value!.getValidatedData()
  if (isEmpty(delta)) return window.$message.info("没有修改内容")
  await props.api.update(props.record.id, delta)
  window.$message.success("保存成功")
}
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <ModuleBaseEditor ref="baseRef" :record="record" :tag-options="tags ?? []" />
    </n-tab-pane>
    <n-tab-pane name="params" tab="参数管理" display-directive="show">
      <ModuleParamEditor ref="paramRef" v-model:value="record.params" />
    </n-tab-pane>
    <n-tab-pane name="outputs" tab="输出接口管理" display-directive="show">
      <n-text>声明模块的输出结果的路径，此接口定义用于自动绑定可视化图表和流程定义中上下游步骤之间的数据传递。</n-text>
      <ModuleOutputEditor ref="outputRef" v-model:value="record.outputs" class="mt-4 " />
    </n-tab-pane>
    <n-tab-pane name="images" tab="镜像管理" display-directive="show">
    </n-tab-pane>
    <n-tab-pane name="extra" tab="其他设置" display-directive="show">
      <ModuleExtraEditor ref="extraRef" :record="record" />
    </n-tab-pane>
    <template #suffix>
      <n-button type="primary" class="w-80px" @click="save">保存</n-button>
    </template>
  </n-tabs>
</template>
