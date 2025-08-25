<script setup lang="ts">
import type { FormInst } from 'naive-ui'
import { USUAL_RULES } from '@bios/utils/form'
import { StepRunningModeFormItems, StepRunningMode, type RunningModeDataType } from '../../pipeline'
import { getNowTimestampString } from '@bios/utils/date'

interface Props {
  module: BModule
  api: ApiType<BModule>
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>
}
const props = defineProps<Props>()

const formInst = ref<FormInst>()
const fromRules = {
  name: USUAL_RULES.isaVariableStringV2()
}
const formData = ref<{ name: string } & RunningModeDataType>({
  name: `${props.module.name}_${getNowTimestampString()}`,
  running_mode: StepRunningMode.Shell,
  running_docker_container: null,
  running_docker_container_id: null,
  running_docker_custom_image: ''
})

const refreshTaskName = () => {
  formData.value.name = `${props.module.name}_${getNowTimestampString()}`
}
</script>

<template>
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
    <StepRunningModeFormItems v-model:value="formData" :module-id="module.id"
      :get-module-container-list="getModuleContainerList" />
  </n-form>
</template>
