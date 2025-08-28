<script setup lang="ts">
import type { FormInst } from 'naive-ui'

import { BrSubmitButton } from '@bios/ui-br'
import type { BrUploadedFileOrList, BrFileTreeSelectProps } from '@bios/ui-br'
import { USUAL_RULES } from '@bios/utils/form'
import { getNowTimestampString } from '@bios/utils/date'

import { StepRunningModeFormItems, StepFileInputForm } from '../../pipeline'
import { StepRunningMode, getStepRunningModeFormRules, type RunningModeDataType } from '../../pipeline'
import { ModuleSchedulerForm } from '../../server'
import { ModuleAlgoParamForm } from '../param'
import { useStorage } from '@vueuse/core'

interface Props {
  module: BModule
  server: BServer
  treeOptions: BrFileTreeSelectProps
  /** 获取模块容器列表 */
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>
}
const props = defineProps<Props>()


const formData = ref<{
  name: string;
  params: Record<string, any>;
  input_files: { [param: string]: BrUploadedFileOrList };
  computing_resources: Partial<BPipelineComputingResource & BPipelineStepComputingResource>
} & RunningModeDataType>({
  name: `${props.module.name}_${getNowTimestampString()}`,
  running_mode: StepRunningMode.Shell,
  running_docker_container: null,
  running_docker_container_id: null,
  running_docker_custom_image: null,
  computing_resources: {},
  input_files: {},
  params: {},
})
const formInst = ref<FormInst>()
const fromRules = {
  name: USUAL_RULES.isaVariableStringV2(),
  ...getStepRunningModeFormRules(formData),
}

const refreshTaskName = () => {
  formData.value.name = `${props.module.name}_${getNowTimestampString()}`
}

const inputFormInst = ref()
const paramFormInst = ref()
const showInputCard = useStorage('bios-module-running-show-input-card', true)
const showParamCard = useStorage('bios-module-running-show-param-card', true)

const onSubmit = async () => {
  let fd: Partial<typeof formData.value> = cloneDeep(formData.value)
  try {
    await formInst.value?.validate()
    // 输入文件
    const inputFiles = await inputFormInst.value.getValidatedData()
    fd.input_files = inputFiles
    // 分析参数
    fd.params = await paramFormInst.value?.validate()
  }
  catch (error) {
    BIOS.$message.error("请检查输入文件或分析参数")
    return
  }
  // 运行模式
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
  console.log(fd)
}
</script>

<template>
  <div>
    <n-form ref="formInst" :rules="fromRules" :model="formData">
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
    <ModuleSchedulerForm v-model:value="formData.computing_resources" scene="module" />
    <n-form-item label="输入文件">
      <template #label>
        <span>输入文件</span>
        (<n-button text @click="showInputCard = !showInputCard">
          <n-text type="primary">{{ showInputCard ? "收起" : "展开" }}</n-text>
        </n-button>)
      </template>
      <n-collapse-transition :show="showInputCard">
        <n-card embedded content-style="padding:16px">
          <StepFileInputForm ref="inputFormInst" :params="module.params.filter(d => d.is_input)"
            v-model:value="formData.input_files" :tree-options="treeOptions" />
        </n-card>
      </n-collapse-transition>
    </n-form-item>
    <n-form-item label="分析参数">
      <template #label>
        <span>分析参数</span>
        (<n-button text @click="showParamCard = !showParamCard">
          <n-text type="primary">{{ showParamCard ? "收起" : "展开" }}</n-text>
        </n-button>)
      </template>
      <n-collapse-transition :show="showParamCard">
        <n-card embedded content-style="padding:16px">
          <ModuleAlgoParamForm ref="paramFormInst" :data="module.params.filter(d => !d.is_input)"
            include-output-params />
        </n-card>
      </n-collapse-transition>
    </n-form-item>
    <BrSubmitButton show-divider @click="onSubmit" />
  </div>
</template>
