<script setup lang="ts">
import { useInstRef } from '@bios/utils/vue'
import { SubtaskSchedulerForm } from '../../../server'
import { ModuleAlgoParamForm } from '../../../module'
import { getUseStepDetailStore } from './step'
import BaseTab from './step.base.vue'
import PortTab from './step.port.vue'

const props = defineProps<{ step: X6Step; node: X6Node }>()
const useStore = getUseStepDetailStore(props.step)
const store = useStore()
provide('stepDetailStore', store)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', _1: Partial<X6Step>): void
}>()

const tabname = ref('base')
const baseInst = useInstRef("baseInst", BaseTab)
const paramInst = useInstRef('paramInst', ModuleAlgoParamForm)
const schedulerInst = useInstRef('schedulerInst', SubtaskSchedulerForm)
const portInst = useInstRef("portInst", PortTab)

const formInstList = [baseInst, paramInst, schedulerInst, portInst]
const submit = async () => {
  if (tabname.value === 'port') {
    portInst.value.validate()
    emit('submit', {})
  }
  else {
    try {
      await Promise.all(formInstList.map(inst => inst.value.validate()))
      emit('submit', store.getUpdatedStepPartialData())
    } catch (error: unknown) {
      const errors = (error as { message: string }[][]).flat()
      errors.forEach(e => BIOS.$message.error(e.message))
    }
  }
}

defineExpose({ reRender: () => store.reRender() })
</script>

<template>
  <n-card title="详情" class="min-h-[calc(100vh-100px)]" closable @close="emit('close')">
    <n-tabs :key="store.key" v-model:value="tabname" default-value="base">
      <n-tab-pane name="base" tab="基本信息" display-directive="show">
        <BaseTab ref="baseInst" />
      </n-tab-pane>
      <n-tab-pane name="param" tab="分析参数" display-directive="show">
        <ModuleAlgoParamForm ref="paramInst" v-model:value="store.paramData" :params="step.module.params" />
      </n-tab-pane>
      <n-tab-pane name="scheduler" tab="资源调度器" display-directive="show">
        <SubtaskSchedulerForm ref="schedulerInst" v-model:value="store.resourceData" />
      </n-tab-pane>
      <n-tab-pane name="port" tab="端口管理" display-directive="show">
        <PortTab ref="portInst" :node="node" />
      </n-tab-pane>
      <template #suffix>
        <n-button type="primary" @click="submit">保存</n-button>
      </template>
    </n-tabs>
  </n-card>
</template>
