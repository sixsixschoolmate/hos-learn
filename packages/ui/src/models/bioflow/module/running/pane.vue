<script setup lang="ts">
import { useStorage } from '@vueuse/core'

import { BrCollapseTransition } from '@bios/ui-br'
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import { useInstRef, useNFormInstRef } from '@bios/utils/vue'

import { PipelineRunningStartBoard, type SubmitPayload } from '../../pipeline/running/start-board'
import { InputSampleList, K_PLACEHOLDER, K_REPEAT } from '../../pipeline/running/input-sample-list'

import { StepRunningModeFormItems } from '../../pipeline'
import { StepRunningMode, getStepRunningModeFormRules, type RunningModeDataType } from '../../pipeline'
import { ModuleSchedulerForm } from '../../server'
import { ModuleAlgoParamForm } from '../param'

import { makeModuleTask } from './utils'


interface Props {
  module: BModule
  treeOptions: BrFileTreeSelectProps
  /** 获取模块容器列表 */
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>
}
const props = defineProps<Props>()
const emit = defineEmits<{ (e: "submit", _1: BTaskUpload): void }>()

type FormDataType = {
  params: Record<string, any>;
  resources: Partial<BPipelineResources & BStepResources>
  dev_options: BTaskDevOptions;
} & RunningModeDataType

const formData = ref<FormDataType>({
  running_mode: StepRunningMode.Shell,
  running_docker_container: null,
  running_docker_container_id: null,
  running_docker_custom_image: null,
  resources: {},
  params: {},
  dev_options: {
    mode: "submit",
    submit: true,
    submit_but_not_exec: false
  },
})

const runningModeFormInst = useNFormInstRef("runningModeFormInst")
const runningModeFormRules = getStepRunningModeFormRules(formData)

const paramFormInst = ref()
const showInputCard = useStorage('bios-module-running-show-input-card', true)
const showParamCard = useStorage('bios-module-running-show-param-card', true)
const isDevMode = useStorage('bios-module-running-enabled-dev-mode', false)

// 输入组件实例、输入参数列表、输入源信息、输入文件行
const inputInst = useInstRef('inputInst', InputSampleList)
const inputParams = computed(() => props.module.params.filter(d => d.is_input))
const feedInfoList = computed(() => inputParams.value.map<BFeedInfo>(d => ({ name: d.name, type: 'repeat' })))
const inputFileRows = ref<BFileRow[]>(feedInfoList.value.map(d => ({ Repeat: K_REPEAT, Feed: d.name, FilePath: K_PLACEHOLDER })))

// 数据验证
const validateFormData = async () => {
  let rtd = { ...formData.value } as FormDataType

  let hasError = false
  // 运行方式参数组验证
  try { await runningModeFormInst.value.validate(); }
  catch (_) { hasError = true; }
  // 输入文件参数组验证
  try { await inputInst.value.validate(); }
  catch (_) { showInputCard.value = true; hasError = true; }
  // 分析参数组验证
  try { rtd.params = await paramFormInst.value?.validate(); }
  catch (_) { showParamCard.value = true; hasError = true; }
  // 以上任一验证失败则不继续
  if (hasError) return

  // 运行方式和运行镜像参数整理
  if (rtd.running_mode === StepRunningMode.Shell) {
    rtd.running_docker_container = null
    rtd.running_docker_custom_image = null
  } else if (rtd.running_mode === StepRunningMode.Docker) {
    if (rtd.running_docker_custom_image) {
      rtd.running_docker_container = null
    } else {
      rtd.running_docker_custom_image = null
    }
  }

  return rtd
}

const moduleSchedulerInst = useInstRef('moduleSchedulerInst', ModuleSchedulerForm, { settable: true })
const setModuleSchedulerInst = (el: any) => { moduleSchedulerInst.value = el }

const onSubmit = async (payload: SubmitPayload) => {
  const fd = await validateFormData()
  if (!fd) return
  const taskData = makeModuleTask({
    module: props.module,
    name: payload.name,
    params: fd.params,
    files: inputFileRows.value,
    taskResources: moduleSchedulerInst.value.getTaskResources(),
    subtaskResources: moduleSchedulerInst.value.getSubtaskResources(),
    runningModeData: pick(fd, ['running_mode', 'running_docker_container', 'running_docker_custom_image']),
    optional: {
      dev_enabled: isDevMode.value,
      dev_options: fd.dev_options!,
    }
  })
  emit('submit', taskData)
}
</script>

<template>
  <PipelineRunningStartBoard :name-prefix="module.name" @submit="onSubmit">
    <template #extra="{ setSchedulerInst }">
      <n-form ref="runningModeFormInst" :rules="runningModeFormRules" :model="formData">
        <!-- 此处不用 v-model 双向绑定，避免 formData 的其他属性被覆盖  -->
        <StepRunningModeFormItems :value="formData" :module-id="module.id"
          :get-module-container-list="getModuleContainerList" @update-value="data => Object.assign(formData, data)" />
      </n-form>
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
            <InputSampleList ref="inputInst" :feeds="feedInfoList" v-model:files="inputFileRows" class="h-600px!" />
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
      <ModuleSchedulerForm v-model:value="formData.resources" :ref="(el: any) => {
        setSchedulerInst(el);
        setModuleSchedulerInst(el);
      }" />
    </template>
  </PipelineRunningStartBoard>
</template>

<style scoped>
.form-item :deep(.n-form-item-blank) {
  min-height: 0 !important;
}
</style>