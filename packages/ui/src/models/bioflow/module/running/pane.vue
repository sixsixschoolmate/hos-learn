<script setup lang="ts">
import type { FormInst } from 'naive-ui'

import { BrSubmitButton } from '@bios/ui-br'
import { USUAL_RULES } from '@bios/utils/form'
import { getNowTimestampString } from '@bios/utils/date'

import { StepRunningModeFormItems, StepRunningMode, getStepRunningModeFormRules, type RunningModeDataType } from '../../pipeline'
import { ModuleSchedulerForm } from '../../server'

interface Props {
  module: BModule
  server: BServer
  /** 获取模块容器列表 */
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>
}
const props = defineProps<Props>()


const formData = ref<{
  name: string;
  computing_resources: Partial<BPipelineComputingResource & BPipelineStepComputingResource>
} & RunningModeDataType>({
  name: `${props.module.name}_${getNowTimestampString()}`,
  running_mode: StepRunningMode.Shell,
  running_docker_container: null,
  running_docker_container_id: null,
  running_docker_custom_image: null,
  computing_resources: {}
})
const formInst = ref<FormInst>()
const fromRules = {
  name: USUAL_RULES.isaVariableStringV2(),
  ...getStepRunningModeFormRules(formData),
}

const refreshTaskName = () => {
  formData.value.name = `${props.module.name}_${getNowTimestampString()}`
}

const onSubmit = async () => {
  try { await formInst.value?.validate() }
  catch (error) { return }
  let fd: Partial<typeof formData.value> = cloneDeep(formData.value)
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

  console.log(fd.computing_resources)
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
    <BrSubmitButton show-divider @click="onSubmit" />
  </div>
</template>
