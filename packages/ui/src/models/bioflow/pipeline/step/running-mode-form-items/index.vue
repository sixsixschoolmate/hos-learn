<script setup lang="ts">
import { BrSugguestiveInput } from '@bios/ui-br'
import { useCachedModuleContainers, StepRunningMode, StepRunningModeOptions, type RunningModeDataType } from './utils'

const allowedKeys = ['running_mode', 'running_docker_container', 'running_docker_container_id', 'running_docker_custom_image']

const initialValue: RunningModeDataType = {
  running_mode: StepRunningMode.DEFAULT,
  running_docker_container: null,
  running_docker_container_id: null,
  running_docker_custom_image: null
}

const props = defineProps<{
  value: RunningModeDataType;
  module: BModule;
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>
}>()
const { module: MODULE_OBJ } = props

const emit = defineEmits<{
  // 此处不用 v-model 双向绑定，避免 stepEx 的其他属性被覆盖 
  (e: "update-value", v: RunningModeDataType): void
}>()

const formData = ref<RunningModeDataType>(Object.assign(initialValue, props.value))
const isDocker = computed(() => formData.value.running_mode === StepRunningMode.DOCKER)

// 模块镜像候选列表
const moduleId = computed(() => props.module.id)
const { containers, containerOptions } = useCachedModuleContainers(moduleId, props.getModuleContainerList)

watch(() => formData.value.running_mode, val => {
  // 当切换到镜像运行时，若模块有默认镜像且用户未指定自定义镜像，则自动填充默认镜像
  if (val === StepRunningMode.DOCKER && MODULE_OBJ.default_container && !formData.value.running_docker_custom_image) {
    formData.value.running_docker_container = MODULE_OBJ.default_container
    formData.value.running_docker_container_id = MODULE_OBJ.default_container.id
  }
})

watch(formData, fd => {
  const _container = containers.value?.find(c => c.id === fd.running_docker_container_id)
  fd.running_docker_container = _container ?? null
  emit("update-value", pick(fd, allowedKeys) as any)
}, { deep: true })

</script>

<template>
  <n-form-item label="运行方式" required>
    <n-radio-group v-model:value="formData.running_mode" path="running_mode">
      <template v-for="mode in StepRunningModeOptions" :key="mode.value">
        <n-radio-button :value="mode.value">
          <div class="w-150px fx-c">{{ mode.label }}</div>
        </n-radio-button>
      </template>
    </n-radio-group>
  </n-form-item>
  <n-form-item v-if="isDocker" label="镜像版本" path="$running_docker_image" required>
    <BrSugguestiveInput note="同时指定时，优先使用自定义镜像名称">
      <div class="w-full fx-b gap-2">
        <n-select v-model:value="formData.running_docker_container_id" :options="containerOptions ?? []" filterable
          placeholder="选择仓库镜像" />
        <n-text>或</n-text>
        <n-input v-model:value="formData.running_docker_custom_image" placeholder="输入自定义镜像名称" />
      </div>
    </BrSugguestiveInput>
  </n-form-item>
</template>
