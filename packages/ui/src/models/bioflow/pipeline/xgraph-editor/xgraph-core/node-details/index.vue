<script setup lang="ts">
import _ from 'lodash';
import BaseTab from './tab.base.vue'

interface Props {
  step: BPipelineStep
  options?: {
    showResourcesSetting?: boolean
  }
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'submit'): void
}>()

const onUpdate = (name: string, nval: string, oval: string) => {
  // console.log(`onUpdate: ${name}, new value: ${nval}, old value: ${oval}`);
}

const baseRef = ref()
const submit = async () => {
  await baseRef.value.validate()
  emit('submit')
}
</script>

<template>
  <n-card class="min-h-[calc(100vh-100px)]">
    <n-tabs default-value="base">
      <n-tab-pane name="base" tab="基本设置" display-directive="show">
        <BaseTab ref="baseRef" :step="step" @update="onUpdate" />
      </n-tab-pane>
      <n-tab-pane name="params" tab="参数设置" display-directive="show"></n-tab-pane>
      <n-tab-pane v-if="options?.showResourcesSetting" name="scheduler" tab="调度器设置"
        display-directive="show"></n-tab-pane>
      <template #suffix>
        <n-button type="primary" @click="submit">确定</n-button>
      </template>
    </n-tabs>
  </n-card>
</template>
