<script setup lang="ts">
import { USUAL_RULES } from '@bios/utils/form'
import { StepRunningMode, RUNNING_MODES } from './tab.base'
import { useCachedModuleContainers } from './tab.base'
import { type X6StepEx } from './tab.base'

const props = defineProps<{ step: X6Step }>()

const stepEx = ref<X6StepEx>(props.step) // 强引用

// 模块镜像候选列表
const moduleId = computed(() => props.step.module.id)
const { containers, containerOptions } = useCachedModuleContainers(moduleId)

// 表单验证
const formInst = useTemplateRef("formInst")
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
  await formInst.value?.validate()
  const data: Partial<X6Step> = pick(stepEx.value, ['name', 'description', 'is_merge', 'running_mode', 'running_docker_custom_image'])
  data['running_docker_container'] = containers.value?.find(c => c.id === stepEx.value.running_docker_container_id) ?? null
  return data
}
defineExpose({ validate })
</script>

<template>
  <n-form ref="formInst" :model="stepEx" :rules="formRules" label-placement="left" label-width="80px">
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
    <n-form-item class="mb-2" label="运行方式">
      <n-radio-group v-model:value="stepEx.running_mode">
        <n-radio-button v-for="mode in RUNNING_MODES" :key="mode.value" :value="mode.value" :label="mode.label" />
      </n-radio-group>
    </n-form-item>
    <n-form-item v-if="stepEx.running_mode === StepRunningMode.Docker" label="镜像版本" path="$docker_image">
      <div class="w-full fx-b gap-2">
        <n-select v-model:value="stepEx.running_docker_container_id" :options="containerOptions ?? []" filterable
          placeholder="选择仓库镜像" />
        <n-input v-model:value="stepEx.running_docker_custom_image" placeholder="或输入自定义镜像名称 (优先)" />
      </div>
    </n-form-item>
  </n-form>
</template>
