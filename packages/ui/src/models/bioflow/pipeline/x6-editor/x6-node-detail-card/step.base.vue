<script setup lang="ts">
import { useNFormInstRef } from '@bios/utils/vue'
import { USUAL_RULES } from '@bios/utils/form'
import { StepRunningModeFormItems } from '../../step'
import type { StepDetailStoreType } from './step'

const getModuleContainerList = inject<(m: number) => Promise<BModuleContainer[]>>('getModuleContainerList')!
const store = inject<StepDetailStoreType>('stepDetailStore')!
const controlOptions = inject<X6ControlOption>('x6ControlOptions')!
const disabled = controlOptions.disableEditStepNodeDetailBaseInfo ?? false

// 表单验证
const formInst = useNFormInstRef('formInst')
const formRules = computed(() => ({
  name: USUAL_RULES.isaVariableStringV2('步骤名称'),
  $docker_image: {
    validator() {
      const d = store.baseData
      if (!d.running_docker_container_id && !d.running_docker_custom_image) {
        return new Error('请至少选择一个Docker镜像版本或输入自定义镜像名称')
      }
    },
  },
}))

defineExpose({ validate: async () => { await formInst.value.validate() } })
</script>

<template>
  <n-form ref="formInst" :model="store.baseData" :rules="formRules" :disabled="disabled" label-placement="left"
    label-width="80px">
    <n-form-item label="步骤名称" path="name">
      <n-input v-model:value="store.baseData.name" placeholder="输入步骤名称" />
    </n-form-item>
    <n-form-item label="关联模块">
      <n-input :value="store.step.module.name" filterable disabled />
    </n-form-item>
    <n-form-item label="功能描述">
      <n-input v-model:value="store.baseData.description" placeholder="简要描述此步骤的功能" />
    </n-form-item>
    <n-form-item label="样本合并">
      <n-switch v-model:value="store.baseData.is_merge" />
      <span class="ml-2">该步骤是否用于对所有样本独立结果的综合分析？即输入是所有样本的独立结果，输出是与具体样本无关的综合结果。</span>
    </n-form-item>
    <!-- 此处不用 v-model 双向绑定，避免 baseData 的其他属性被覆盖  -->
    <StepRunningModeFormItems :key="store.baseData.running_mode" :value="(store.baseData as any)"
      :module-id="store.step.module.id" :get-module-container-list="getModuleContainerList"
      @update-value="data => Object.assign(store.baseData, data)" />
  </n-form>
</template>
