<script setup lang="ts">
import type { FormInst } from 'naive-ui'
import { useStorage } from '@vueuse/core'

import { BrSubmitButton, BrSugguestiveInput, BrCollapseTransition } from '@bios/ui-br'
import type { BrUploadedFileOrList, BrFileTreeSelectProps } from '@bios/ui-br'
import { getNowTimestampString } from '@bios/utils/date'
import { USUAL_RULES } from '@bios/utils/form'
import { viewJSONDataInNewTab } from '@bios/utils'

import { StepRunningModeFormItems, StepFileInputForm } from '../../pipeline'
import { StepRunningMode, getStepRunningModeFormRules, type RunningModeDataType } from '../../pipeline'
import { ModuleSchedulerForm } from '../../server'
import { ModuleAlgoParamForm } from '../param'
import { DevOptionCard, type DevOptionData } from '../../chore'

import type { ModuleRunningData } from './typing'

interface Props {
  module: BModule
  server: BServer
  treeOptions: BrFileTreeSelectProps
  /** 获取模块容器列表 */
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>
}
const props = defineProps<Props>()
const emit = defineEmits<{ (e: "submit", _1: ModuleRunningData): void }>()

const formData = ref<{
  name: string;
  params: Record<string, any>;
  input_files: { [param: string]: BrUploadedFileOrList };
  computing_resources: Partial<BPipelineComputingResource & BPipelineStepComputingResource>
  dev_options: DevOptionData;
} & RunningModeDataType>({
  name: `${props.module.name}_${getNowTimestampString()}`,
  running_mode: StepRunningMode.Shell,
  running_docker_container: null,
  running_docker_container_id: null,
  running_docker_custom_image: null,
  computing_resources: {},
  input_files: {},
  params: {},
  dev_options: {
    print_only: false,
    submit: true,
    submit_but_not_exec: false
  },
})
const baseFormInst = ref<FormInst>()
const fromRules = {
  name: USUAL_RULES.isaVariableStringV2(),
  ...getStepRunningModeFormRules(formData),
}

const refreshTaskName = () => {
  formData.value.name = `${props.module.name}_${getNowTimestampString()}`
}

const inputFormInst = ref()
const paramFormInst = ref()
const schedulerFormInst = ref()
const showInputCard = useStorage('bios-module-running-show-input-card', true)
const showParamCard = useStorage('bios-module-running-show-param-card', true)
const isDevMode = useStorage('bios-module-running-enabled-dev-mode', false)

const onSubmit = async () => {
  let fd: Partial<typeof formData.value> = { ...formData.value }

  // 验证请求参数
  let hasError = false
  try { await baseFormInst.value?.validate(); }
  catch (_) { hasError = true; }
  try { fd.input_files = await inputFormInst.value?.getValidatedData(); }
  catch (_) { showInputCard.value = true; hasError = true; }
  try { fd.params = await paramFormInst.value?.validate(); }
  catch (_) { showParamCard.value = true; hasError = true; }
  if (hasError) return

  // 处理运行模式和镜像参数
  delete fd.running_docker_container_id
  if (fd.running_mode === StepRunningMode.Shell) {
    delete fd.running_docker_container
    delete fd.running_docker_custom_image
  } else if (fd.running_mode === StepRunningMode.Docker) {
    if (fd.running_docker_custom_image) {
      delete fd.running_docker_container
    } else {
      delete fd.running_docker_custom_image
    }
  }

  // 请求参数转换
  const reqdata: ModuleRunningData = {
    name: fd.name!,
    params: fd.params!,
    files: fd.input_files!,
    resources: {
      graph: schedulerFormInst.value.getGraphResources(),
      subtask: schedulerFormInst.value.getSubtaskResources(),
    },
    dev_enabled: isDevMode.value,
    dev_options: fd.dev_options!
  }

  // 检查调试选项
  if (reqdata.dev_enabled) {
    refreshTaskName() // 调试模式下提交任务总是刷新任务名称
    const qd = reqdata.dev_options!
    if (qd.print_only) {
      viewJSONDataInNewTab(reqdata)
      return
    }
  }
  emit('submit', reqdata)
}
</script>

<template>
  <div class="w-full">
    <div class="w-full fx-r">
      <n-checkbox v-model:checked="isDevMode">调试选项</n-checkbox>
    </div>
    <n-form ref="baseFormInst" :rules="fromRules" :model="formData">
      <n-form-item label="任务名称" path="name">
        <n-input v-model:value="formData.name" placeholder="">
          <template #suffix>
            <n-button text size="large" @click="refreshTaskName">
              <i-material-symbols-light-refresh />
            </n-button>
          </template>
        </n-input>
      </n-form-item>
      <!-- 这里不用 v-model 双向绑定，因为 v-model 会给 formData 整体赋值，从而失去原本的 formData.computing_resources  -->
      <StepRunningModeFormItems :value="formData" :module-id="module.id"
        :get-module-container-list="getModuleContainerList" @update:value="data => Object.assign(formData, data)" />
    </n-form>
    <ModuleSchedulerForm ref="schedulerFormInst" v-model:value="formData.computing_resources" scene="module" />
    <n-form-item label="输入文件" class="form-item">
      <template #label>
        <span>输入文件</span>
        (<n-button text @click="showInputCard = !showInputCard">
          <n-text type="primary">{{ showInputCard ? "收起" : "展开" }}</n-text>
        </n-button>)
      </template>
      <div></div>
      <BrCollapseTransition :show="showInputCard">
        <n-card embedded content-style="padding:16px">
          <StepFileInputForm ref="inputFormInst" :params="module.params.filter(d => d.is_input)"
            v-model:value="formData.input_files" :tree-options="treeOptions" />
        </n-card>
      </BrCollapseTransition>
    </n-form-item>
    <n-form-item label="分析参数" class="form-item">
      <template #label>
        <span>分析参数</span>
        (<n-button text @click="showParamCard = !showParamCard">
          <n-text type="primary">{{ showParamCard ? "收起" : "展开" }}</n-text>
        </n-button>)
      </template>
      <BrCollapseTransition :show="showParamCard">
        <n-card embedded content-style="padding:16px">
          <ModuleAlgoParamForm ref="paramFormInst" v-model:value="formData.params"
            :params="module.params.filter(d => !d.is_input)" include-output-params />
        </n-card>
      </BrCollapseTransition>
    </n-form-item>
    <n-form-item v-if="isDevMode" label="调试选项">
      <BrSugguestiveInput note="启用调试功能后，提交任务总是会停留在当前页面并自动刷新任务名称">
        <DevOptionCard v-model:value="formData.dev_options!" />
      </BrSugguestiveInput>
    </n-form-item>
    <BrSubmitButton show-divider @click="onSubmit" />
  </div>
</template>

<style scoped>
.form-item :deep(.n-form-item-blank) {
  min-height: 0 !important;
}
</style>