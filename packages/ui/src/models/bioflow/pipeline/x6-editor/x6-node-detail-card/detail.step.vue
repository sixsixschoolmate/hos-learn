<script setup lang="ts">
import { flatten } from 'lodash'
import { getInject, useInstRef } from '@bios/utils/vue'
import BaseTab from './tab.base.vue'
import ParamsTab from './tab.params.vue'
import PortTab from './tab.port.vue'

const getModuleContainerList = getInject('getModuleContainerList', '0xb8ed8079') as (m: number) => Promise<BModuleContainer[]>

interface Props {
  step: X6Step
  node: X6Node
  options?: {
    showSchedulerTab?: boolean
  }
}
defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', _1: Partial<X6Step>): void
}>()

const tabname = ref('base')
const baseFormInst = useInstRef("baseFormInst", BaseTab)
const paramFormInst = useInstRef('paramFormInst', ParamsTab)
const portInst = useInstRef("portInst", PortTab)
const formInstList = [baseFormInst, paramFormInst, portInst]
const submit = async () => {
  if (tabname.value === 'port') {
    await portInst.value?.validate()
    emit('submit', {})
  }
  else {
    try {
      const results = await Promise.all(formInstList.map(ins => ins.value?.validate()))
      const mergedResult = Object.assign({}, ...results)
      emit('submit', mergedResult)
    } catch (error: unknown) {
      const errors = flatten(error as { message: string }[][])
      errors.forEach(e => BIOS.$message.error(e.message))
    }
  }
}
</script>

<template>
  <n-card title="详情" class="min-h-[calc(100vh-100px)]" closable @close="emit('close')">
    <n-tabs v-model:value="tabname" default-value="base">
      <n-tab-pane name="base" tab="基本信息" display-directive="show">
        <BaseTab ref="baseFormInst" :step="step" :get-module-container-list="getModuleContainerList" />
      </n-tab-pane>
      <n-tab-pane name="param" tab="分析参数" display-directive="show">
        <ParamsTab ref="paramFormInst" :step="step" />
      </n-tab-pane>
      <n-tab-pane v-if="options?.showSchedulerTab" name="scheduler" tab="资源调度器" display-directive="show"></n-tab-pane>
      <n-tab-pane name="port" tab="端口管理" display-directive="show">
        <PortTab ref="portInst" :node="node" />
      </n-tab-pane>
      <template #suffix>
        <n-button type="primary" @click="submit">确定</n-button>
      </template>
    </n-tabs>
  </n-card>
</template>
