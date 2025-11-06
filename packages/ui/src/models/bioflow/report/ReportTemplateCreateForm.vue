<template>
  <n-form ref="formInstRef" :model="dataRef" :rules="formRules" label-width="80px">
    <n-form-item label="分析模块" path="module">
      <n-input :value="module?.name" disabled placeholder="loading..." />
    </n-form-item>
    <n-form-item label="模板名称" path="name">
      <n-input :value="dataRef.name" placeholder="请输入模板名称" />
    </n-form-item>
    <n-form-item label="是否在任务成功后自动生成对应报告" path="auto_on_task_success">
      <n-switch v-model:value="dataRef.auto_on_task_success" />
    </n-form-item>
    <n-form-item label="模板内容" path="content">
      <n-input v-model:value="dataRef.content" type="textarea" :autosize="{ minRows: 10, maxRows: 20 }" placeholder="请输入模板内容" />
    </n-form-item>
    <n-form-item label="模板样式表" path="style_sheet">
      <n-input v-model:value="dataRef.style_sheet" type="textarea" :autosize="{ minRows: 5, maxRows: 10 }" placeholder="请输入模板样式表" />
    </n-form-item>
    <n-form-item label="渲染器" path="renderer">
      <n-input v-model:value="dataRef.renderer" type="textarea" :autosize="{ minRows: 5, maxRows: 10 }" placeholder="请输入渲染器代码" />
    </n-form-item>
    <n-form-item label="示例数据" path="demodata">
      <n-input v-model:value="dataRef.demodata" type="textarea" :autosize="{ minRows: 5, maxRows: 10 }" placeholder="请输入示例数据" />
    </n-form-item>
  </n-form>
</template>

<script setup lang="ts">
import { NForm, type FormRules } from 'naive-ui'
import { useInstRef } from '@bios/utils/vue'
import { diffObjects } from '@bios/utils/exjs'
import { getRandomString } from '@bios/utils/random'

const props = defineProps<{ record: BReportTemplate; module?: BModule }>()
const emit = defineEmits<{ (e: 'update:record', record: BReportTemplate): void }>()

const origin = cloneDeep(props.record)
const dataRef = useDataObjectRef(props.record, obj => emit('update:record', obj))
const formInstRef = useInstRef('formInstRef', NForm)
const formRules: FormRules = {}

const validate = async () => {
  if (!formInstRef.value) return false
  let valid = true
  await formInstRef.value.validate().catch(() => (valid = false))
  return valid
}
const getValidatedData = async () => {
  return (await validate()) ? diffObjects(origin, dataRef.value) : null
}

defineExpose({ validate, getValidatedData })
</script>

<script lang="ts">
const useDataObjectRef = (record: BReportTemplate, onChange: (obj: BReportTemplate) => void) => {
  const dataRef = ref(cloneDeep(record))
  const tab = '    '
  if (isEmpty(dataRef.value.name)) {
    dataRef.value.name = `ReportTemplate_${getRandomString(6)}`
  }
  if (isEmpty(dataRef.value.content)) {
    dataRef.value.content = '<h1>{{ title }}</h1>\n<p>{{ description }}</p>'
  }
  if (isEmpty(dataRef.value.renderer)) {
    dataRef.value.renderer = `def render(ctx):\n${tab}return {\n${tab}${tab}"title": "报告标题",\n${tab}${tab}"description": "这是一个报告示例"\n${tab}}`
  }
  if (isEmpty(dataRef.value.demodata)) {
    dataRef.value.demodata = `{\n${tab}"title": "报告标题",\n${tab}"description": "这是一个报告示例"\n}`
  }
  watch(dataRef, onChange, { deep: true, immediate: true })
  return dataRef
}
</script>
