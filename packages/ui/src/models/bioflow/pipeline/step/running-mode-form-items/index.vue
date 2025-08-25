<script setup lang="ts">
import { useCachedModuleContainers, StepRunningMode, StepRunningModeOptions, type RunningModeDataType } from './utils'

const initialValue: RunningModeDataType = {
  running_mode: StepRunningMode.Shell,
  running_docker_container: null,
  running_docker_container_id: null,
  running_docker_custom_image: null
}

const props = defineProps<{
  value: RunningModeDataType;
  moduleId: number;
  getModuleContainerList: (m: number) => Promise<BModuleContainer[]>

}>()
const emit = defineEmits<{ (e: "update:value", v: RunningModeDataType): void }>()

const formdata = ref<RunningModeDataType>(Object.assign(initialValue, props.value))
const rule = computed(() => ({
  validator() {
    const d = formdata.value
    if (!d.running_docker_container_id && !d.running_docker_custom_image) {
      return new Error('请至少选择一个Docker镜像版本或输入自定义镜像名称')
    }
  },
}))

// 模块镜像候选列表
const moduleId = computed(() => props.moduleId)
const { containers, containerOptions } = useCachedModuleContainers(moduleId, props.getModuleContainerList)

watch(formdata, fd => {
  const _container = containers.value?.find(c => c.id === fd.running_docker_container_id)
  fd.running_docker_container = _container ?? null
  emit("update:value", fd)
}, { deep: true })

</script>

<template>
  <n-form-item label="运行方式">
    <n-radio-group v-model:value="formdata.running_mode">
      <n-radio-button v-for="mode in StepRunningModeOptions" :key="mode.value" :value="mode.value"
        :label="mode.label" />
    </n-radio-group>
  </n-form-item>
  <n-form-item v-if="formdata.running_mode === StepRunningMode.Docker" label="镜像版本" :rule="rule">
    <div class="w-full fx-b gap-2">
      <n-select v-model:value="formdata.running_docker_container_id" :options="containerOptions ?? []" filterable
        placeholder="选择仓库镜像" />
      <n-input v-model:value="formdata.running_docker_custom_image" placeholder="或输入自定义镜像名称 (优先)" />
    </div>
  </n-form-item>
</template>
