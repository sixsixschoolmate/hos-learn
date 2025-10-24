<script setup lang="ts">
import { get, pick } from 'lodash'
import { diffObjects } from '@bios/utils/exjs'
import { ModuleParamEditor } from './param'
import { ModuleOutputEditor } from './output'
import { ModuleChartBindingEditor } from './binding'
import { ModuleBaseEditor, ModuleExtraEditor } from './base'
import { ModuleContainerListTable } from '../module-container'
import { useContainerLazyLoading, useDefaultContainerColumn } from './use'

type M = BModule
interface Props {
  record: M;
  tags: BDataTag[];
  api: ApiType<M>;
  containerApi: ApiType<BModuleContainer>;
  getContainerList: () => Promise<BModuleContainer[]>;
}
const props = defineProps<Props>()

const origin = cloneDeep(props.record)
const record = ref(cloneDeep(props.record))
const { tabValue, loadedTabs, containers } = useContainerLazyLoading('detail', 'containers', props.getContainerList)
const { column: defaultContainerColumn } = useDefaultContainerColumn({
  editable: true,
  moduleRef: record,
  containersRef: containers,
  update: delta => props.api.update(record.value.id, delta)
})

const baseRef = ref<InstanceType<typeof ModuleBaseEditor>>()
const paramRef = ref<InstanceType<typeof ModuleParamEditor>>()
const outputRef = ref<InstanceType<typeof ModuleOutputEditor>>()
const extraRef = ref<InstanceType<typeof ModuleExtraEditor>>()
const bindingRef = ref<InstanceType<typeof ModuleChartBindingEditor>>()
const refs = { base: baseRef, params: paramRef, outputs: outputRef, extra: extraRef, bindings: bindingRef }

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
  <!-- TODO 使用 DataEditTabs 重构 -->
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <template v-if="loadedTabs.base">
        <ModuleBaseEditor ref="baseRef" :record="record" :tag-options="tags ?? []" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="params" tab="参数管理" display-directive="show">
      <template v-if="loadedTabs.params">
        <ModuleParamEditor ref="paramRef" :value="record.params" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="outputs" tab="输出接口管理" display-directive="show">
      <template v-if="loadedTabs.outputs">
        <n-text>声明模块的输出结果的路径，此接口定义用于自动绑定可视化图表和流程定义中上下游步骤之间的数据传递。</n-text>
        <ModuleOutputEditor ref="outputRef" :value="record.outputs" class="mt-4 " />
      </template>
    </n-tab-pane>
    <n-tab-pane name="containers" tab="镜像管理" display-directive="show">
      <template v-if="loadedTabs.containers">
        <ModuleContainerListTable editable :api="containerApi" :records="containers" :module="record"
          :default-container-column="defaultContainerColumn" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="bindings" tab="图表关联设置" display-directive="show">
      <template v-if="loadedTabs.bindings">
        <ModuleChartBindingEditor ref="bindingRef" :module="record" />
      </template>
    </n-tab-pane>
    <n-tab-pane name="extra" tab="其他设置" display-directive="show">
      <template v-if="loadedTabs.extra">
        <ModuleExtraEditor ref="extraRef" :record="record" />
      </template>
    </n-tab-pane>
    <template #suffix>
      <div class="sx-2">
        <template v-if="tabValue === 'params' && paramRef">
          <n-button type="default" class="w-80px" @click="paramRef.collapseAll">全部折叠</n-button>
          <n-button type="default" class="w-80px" @click="paramRef.expandAll">全部展开</n-button>
        </template>
        <template v-if="tabValue !== 'containers'">
          <n-button type="primary" class="w-80px" @click="save">保存</n-button>
        </template>
      </div>
    </template>
  </n-tabs>
</template>
