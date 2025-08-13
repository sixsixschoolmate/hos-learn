<script setup lang="ts">
import { StepRunningMode, RUNNING_MODES } from './tab.base'
import { useCachedModuleContainers } from './tab.base'
import { useForm, type BPipelineStepEx } from './tab.base'

const props = defineProps<{ step: BPipelineStep }>()
const emit = defineEmits<{
  <T>(e: 'update', name: string, newVal: T, oldVal: T, payload: { redraw: boolean }): void
}>()

const stepEx = ref<BPipelineStepEx>(props.step) // 强引用

// 模块镜像候选列表
const moduleId = computed(() => props.step.module.id)
const { containerOptions } = useCachedModuleContainers(moduleId)

// 表单验证
const { formInst, formRules, validate } = useForm(stepEx)

// 数据更新事件
// const store = inject('x6GraphStore') as X6GraphStore
const onUpdate = {
  name: (v: string) => emit('update', 'name', v, props.step.name, { redraw: true }),
  description: (v: string) => emit('update', 'description', v, props.step.description, { redraw: false }),
  is_merge: (v: boolean) => emit('update', 'is_merge', v, props.step.is_merge, { redraw: false }),
}

defineExpose({ validate })
</script>

<template>
  <n-form ref="formInst" :model="stepEx" :rules="formRules" label-placement="left" label-width="80px">
    <n-form-item label="步骤名称" path="name">
      <n-input v-model:value="stepEx.name" placeholder="输入步骤名称" @update:value="onUpdate.name" />
    </n-form-item>
    <n-form-item label="关联模块">
      <n-input v-model:value="stepEx.module.name" filterable disabled />
    </n-form-item>
    <n-form-item label="功能描述">
      <n-input v-model:value="stepEx.description" placeholder="简要描述此步骤的功能" @update:value="onUpdate.description" />
    </n-form-item>
    <n-form-item label="样本合并">
      <n-switch v-model:value="stepEx.is_merge" @update:value="onUpdate.is_merge" />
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
