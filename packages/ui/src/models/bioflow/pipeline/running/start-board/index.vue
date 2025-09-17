<script setup lang="ts">
import { ref } from 'vue'
import type { FormRules } from 'naive-ui'
import { useStorage } from '@vueuse/core'

import { BrSubmitButton, BrSugguestiveInput } from '@bios/ui-br'
import { useInstRef, useNFormInstRef } from '@bios/utils/vue'
import { getNowTimestampString } from '@bios/utils/date'
import { getRandomString } from '@bios/utils/random'
import { USUAL_RULES } from '@bios/utils/form'

import { TaskSchedulerForm } from '../../../server'
import { DevOptionCard } from '../../../chore'

export type TaskPartial = Pick<BTaskUpload, 'name' | 'dev_enabled' | 'dev_options'>
  & { resources: Partial<BTaskUpload['resources']> }

interface Props {
  /** 任务名称前缀, 一般是流程的名称 */
  namePrefix: string
}
const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'submit', data: TaskPartial): void }>()
defineExpose({ validate: () => Promise.resolve(true) })

const isDevMode = useStorage('bios-pipeline-running-enabled-dev-mode', false)
const getNewName = () => `${props.namePrefix}_${getNowTimestampString()}_${getRandomString(8)}`

const formData = ref<TaskPartial>({
  name: getNewName(),
  resources: {},
  dev_enabled: isDevMode.value,
  dev_options: {
    mode: "submit",
    submit: true,
    submit_but_not_exec: false
  },
})
const fromRules: FormRules = {
  name: USUAL_RULES.isaVariableStringV2(),
}
const baseInst = useNFormInstRef('baseInst')
const schedulerInst = useInstRef('schedulerInst', TaskSchedulerForm, { settable: true })
const setSchedulerInst = (el: any) => { schedulerInst.value = el }

const onSubmit = async () => {
  let fd: Partial<typeof formData.value> = { ...formData.value }

  // 验证请求参数
  let hasError = false
  try { await baseInst.value?.validate(); }
  catch (_) { hasError = true; }
  if (hasError) return

  // 请求参数转换
  const upTask: TaskPartial = {
    name: fd.name!,
    dev_enabled: isDevMode.value,
    dev_options: fd.dev_options,
    resources: schedulerInst.value.getResources(),
  }

  // 检查调试选项
  if (upTask.dev_enabled) {
    // 调试模式下提交任务总是刷新任务名称
    formData.value.name = getNewName()
  }

  emit('submit', upTask)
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
    <slot name="extra" :setSchedulerInst="setSchedulerInst">
      <TaskSchedulerForm :ref="setSchedulerInst" v-model:value="formData.resources" />
    </slot>
    <n-form-item v-if="isDevMode" label="调试选项">
      <BrSugguestiveInput note="启用调试功能后，提交任务总是会停留在当前页面并自动刷新任务名称">
        <DevOptionCard v-model:value="formData.dev_options!" />
      </BrSugguestiveInput>
    </n-form-item>
    <BrSubmitButton show-divider @click="onSubmit" />
  </div>
</template>
