<script setup lang="ts">
import { useNFormInstRef } from '@bios/utils/vue'
import { USUAL_RULES } from '@bios/utils/form'
import { StepRunningModeFormItems } from '../../step'

const controlOptions = inject('x6ControlOptions') as X6ControlOption
const disabled = controlOptions.disableEditStepNodeDetailBaseInfo ?? false

const props = defineProps<{
  step: X6Step
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>
}>()

const stepEx = ref<X6Step>(props.step) // 强引用

// 模块镜像候选列表
const moduleId = computed(() => props.step.module.id)

// 表单验证
const formInst = useNFormInstRef('formInst')
const formRules = computed(() => ({
  name: USUAL_RULES.isaVariableStringV2('步骤名称'),
  $docker_image: {
    validator() {
      const d = stepEx.value
      if (!d.running_docker_container_id && !d.running_docker_custom_image) {
        return new Error('请至少选择一个Docker镜像版本或输入自定义镜像名称')
      }
    },
  },
}))

const validate = async () => {
  await formInst.value.validate()
  const data: Partial<X6Step> = pick(stepEx.value, [
    'name', 'description', 'is_merge',
    'running_mode', 'running_docker_container', 'running_docker_custom_image'
  ])
  return data
}
defineExpose({ validate })
</script>

<template>
  <n-form ref="formInst" :model="stepEx" :rules="formRules" :disabled="disabled" label-placement="left"
    label-width="80px">
    <n-form-item label="步骤名称" path="name">
      <n-input v-model:value="stepEx.name" placeholder="输入步骤名称" />
    </n-form-item>
    <n-form-item label="关联模块">
      <n-input v-model:value="stepEx.module.name" filterable disabled />
    </n-form-item>
    <n-form-item label="功能描述">
      <n-input v-model:value="stepEx.description" placeholder="简要描述此步骤的功能" />
    </n-form-item>
    <n-form-item label="样本合并">
      <n-switch v-model:value="stepEx.is_merge" />
      <span class="ml-2">该步骤是否用于对所有样本独立结果的综合分析？即输入是所有样本的独立结果，输出是与具体样本无关的综合结果。</span>
    </n-form-item>
    <!-- 此处不用 v-model 双向绑定，避免 stepEx 的其他属性被覆盖  -->
    <StepRunningModeFormItems :value="(stepEx as any)" :module-id="moduleId"
      :get-module-container-list="getModuleContainerList" @update-value="data => Object.assign(stepEx, data)" />
  </n-form>
</template>
