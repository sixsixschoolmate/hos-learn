<script setup lang="ts">
import type { FormRules } from 'naive-ui'
import { useStorage } from '@vueuse/core'
import { BrSubmitButton, BrSugguestiveInput } from '@bios/ui-br'
import { useInstRef, useNFormInstRef } from '@bios/utils/vue'
import { getNowTimestampString } from '@bios/utils/date'
import { viewJSONDataInNewTab } from '@bios/utils'
import { GraphSchedulerForm } from '../../../server'
import { DevOptionCard, type DevOptionData } from '../../../chore'
import { useProcessStore } from './store'

const emit = defineEmits<{ (e: 'submit', data: any): void }>()
defineExpose({ validate: () => Promise.resolve(true) })

const store = useProcessStore()
const isDevMode = useStorage('bios-pipeline-running-enabled-dev-mode', false)
const getNewName = () => `${store.pipeline.name}_${getNowTimestampString()}`

const formData = ref<{
  name: string;
  computing_resources: Partial<BPipelineComputingResource>
  dev_options: DevOptionData;
}>({
  name: getNewName(),
  computing_resources: {},
  dev_options: {
    print_only: false,
    submit: true,
    submit_but_not_exec: false
  },
})
const fromRules: FormRules = {}
const baseInst = useNFormInstRef('baseInst')
const schedulerInst = useInstRef('schedulerInst', GraphSchedulerForm)

const onSubmit = async () => {
  let fd: Partial<typeof formData.value> = { ...formData.value }

  // 验证请求参数
  let hasError = false
  try { await baseInst.value?.validate(); }
  catch (_) { hasError = true; }
  if (hasError) return

  // 请求参数转换
  const reqdata = {
    name: fd.name!,
    resources: schedulerInst.value.getResources(),
    dev_enabled: isDevMode.value,
    dev_options: fd.dev_options
  }

  // 检查调试选项
  if (reqdata.dev_enabled) {
    formData.value.name = getNewName()// 调试模式下提交任务总是刷新任务名称
    const qd = reqdata.dev_options!
    if (qd.print_only) {
      viewJSONDataInNewTab(reqdata)
      return
    }
  } else {
    delete reqdata.dev_options
  }
  emit('submit', reqdata)
}
</script>

<template>
  <div class="w-full">
    <div class="w-full fx-r">
      <n-checkbox v-model:checked="isDevMode">调试选项</n-checkbox>
    </div>
    <n-form ref="baseInst" :rules="fromRules" :model="formData">
      <n-form-item label="任务名称" path="name">
        <n-input v-model:value="formData.name" placeholder="">
          <template #suffix>
            <n-button text size="large" @click="formData.name = getNewName()">
              <i-material-symbols-light-refresh />
            </n-button>
          </template>
        </n-input>
      </n-form-item>
    </n-form>
    <GraphSchedulerForm ref="schedulerInst" v-model:value="formData.computing_resources" />

    <n-form-item v-if="isDevMode" label="调试选项">
      <BrSugguestiveInput note="启用调试功能后，提交任务总是会停留在当前页面并自动刷新任务名称">
        <DevOptionCard v-model:value="formData.dev_options!" />
      </BrSugguestiveInput>
    </n-form-item>

    <BrSubmitButton show-divider @click="onSubmit" />
  </div>
</template>
