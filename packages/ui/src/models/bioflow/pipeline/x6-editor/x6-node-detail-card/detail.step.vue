<script setup lang="ts">
import { flatten } from 'lodash'
import BaseTab from './tab.base.vue'
import ParamsTab from './tab.params.vue'

interface Props {
  step: X6Step
  options?: {
    showSchedulerTab?: boolean
  }
}
defineProps<Props>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', data: Partial<X6Step>): void
}>()

const baseFormInst = useTemplateRef("baseFormInst")
const paramFormInst = useTemplateRef("paramFormInst")
const formInstList = [baseFormInst, paramFormInst]
const submit = async () => {
  try {
    const results = await Promise.all(formInstList.map(ins => ins.value?.validate()))
    const mergedResult = Object.assign({}, ...results)
    emit('submit', mergedResult)
  } catch (error: unknown) {
    const errors = flatten(error as { message: string }[][])
    errors.forEach(e => BIOS.$message.error(e.message))
  }
}
</script>

<template>
  <n-card title="详情" class="min-h-[calc(100vh-100px)]" closable @close="emit('close')">
    <n-tabs default-value="base">
      <n-tab-pane name="base" tab="基本信息" display-directive="show">
        <BaseTab ref="baseFormInst" :step="step" />
      </n-tab-pane>
      <n-tab-pane name="param" tab="分析参数" display-directive="show">
        <ParamsTab ref="paramFormInst" :step="step" />
      </n-tab-pane>
      <n-tab-pane v-if="options?.showSchedulerTab" name="scheduler" tab="资源调度器" display-directive="show"></n-tab-pane>
      <template #suffix>
        <n-button type="primary" @click="submit">确定</n-button>
      </template>
    </n-tabs>
  </n-card>
</template>
