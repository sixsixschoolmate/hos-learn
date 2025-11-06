<script setup lang="ts">
import { diffObjects } from '@bios/utils/exjs'
import { useInstRef } from '@bios/utils/vue'
import { NForm, type FormRules } from 'naive-ui'

const imgSourceOptions = [
  { label: 'biocontainers', value: 'biocontainers' },
  { label: 'quay.io/biocontainers', value: 'quay.io/biocontainers' },
]

const props = defineProps<{ record: BModuleContainer; module?: BModule }>()
const emit = defineEmits<{ (e: 'update:record', record: BModuleContainer): void }>()

const originalImage = cloneDeep(pick(props.record, ['repository', 'tag', 'source', 'description', 'module']))
const imageRef = ref(cloneDeep(originalImage) as BModuleContainer)
watch(imageRef, r => emit('update:record', r), { deep: true })

const formInstRef = useInstRef('formInstRef', NForm)
const formRules: FormRules = {
  module: { required: true, message: '绑定模块不能为空' },
  tag: { required: true, message: '镜像标签不能为空' },
  repository: { required: true, message: '镜像名称不能为空' },
}

const validate = async () => {
  if (!formInstRef.value) return false
  let valid = true
  await formInstRef.value.validate().catch(() => (valid = false))
  return valid
}
const getValidatedData = async () => {
  return (await validate()) ? diffObjects(originalImage, imageRef.value) : null
}

defineExpose({ validate, getValidatedData })
</script>

<template>
  <n-form ref="formInstRef" :model="imageRef" :rules="formRules" label-placement="left" label-width="80px">
    <n-form-item label="分析模块" path="module">
      <n-input :value="module?.name" disabled placeholder="loading..." />
    </n-form-item>
    <n-form-item label="镜像名称" path="repository">
      <n-input
        v-model:value="imageRef.repository"
        placeholder="请输入镜像名称 (例如 docker.byoryn.cn/biocontainers/alpha-diversity:250101 中的 alpha-diversity)"
      />
    </n-form-item>
    <n-form-item label="镜像标签" path="tag">
      <n-input v-model:value="imageRef.tag" placeholder="请输入镜像标签 (例如 docker.byoryn.cn/biocontainers/alpha-diversity:250101 中的 250101)" />
    </n-form-item>
    <n-form-item label="镜像源" path="source">
      <n-select v-model:value="imageRef.source" :options="imgSourceOptions" placeholder="请选择镜像源" />
    </n-form-item>
    <n-form-item label="描述">
      <n-input v-model:value="imageRef.description" type="textarea" :autosize="{ minRows: 5, maxRows: 10 }" placeholder="请输入描述" />
    </n-form-item>
  </n-form>
</template>
