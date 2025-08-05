<script setup lang="ts">
import { NForm } from 'naive-ui'
import { cloneDeep, pick } from 'lodash'
import { diffObjects, isValidJsVariableName } from '@bios/utils/exjs'
import { BrSugguestiveInput } from '@bios/ui-br'
import { DataTagSelector } from '../../../data-tag'

const ALLOWED_FIELDS = ['name', 'description', 'document', 'tags', "category", "vchart_uuid"]
const CATEGORY_OPTIONS = [
  { label: 'Oviz可视化组件', value: 'default' },
  { label: '内置可视化组件', value: 'vue' }
]

const props = defineProps<{ record: BChart; tagOptions: BDataTag[] }>()
const emit = defineEmits<{ (e: 'update:record', record: BChart): void }>()

const origin = pick(props.record, ALLOWED_FIELDS)
const record = ref(cloneDeep(props.record))
watch(record, r => emit('update:record', { ...props.record, ...r }), { deep: true })
watch(() => record.value.category, () => { record.value.name = "" })

const vueChartOptions = Object.values(BIOS.vueChartLoaders).map(({ meta }) => ({
  label: `${meta.name} (${meta.uuid})`,
  value: meta.uuid
}))

const formRef = ref<InstanceType<typeof NForm>>()
const formRules = {
  name: {
    required: true,
    validator(_rule: unknown, value: string) {
      if (!value) return new Error('名称不能为空')
      if (!isValidJsVariableName(value)) return new Error('名称不合法')
      return true
    },
  },
  category: {
    required: true,
    message: '请选择组件类型',
  },
}

const validate = async () => {
  if (!formRef.value) return false
  let valid = true
  await formRef.value.validate().catch(() => valid = false)
  return valid
}
const getValidatedData = async () => {
  return (await validate()) ? diffObjects(origin, record.value) : null
}
defineExpose({ validate, getValidatedData })
</script>

<template>
  <n-form ref="formRef" :model="record" :rules="formRules" label-placement="left" :label-width="130">
    <n-form-item label="名称" path="name">
      <BrSugguestiveInput note="名称仅由字母、数字、下划线_组成, 且不能以数字开头, 建议格式: MyChartName">
        <n-input v-model:value="record.name" placeholder="输入名称" />
      </BrSugguestiveInput>
    </n-form-item>
    <n-form-item label="简要描述" path="description">
      <n-input type="textarea" v-model:value="record.description" :autosize="{ minRows: 3, maxRows: 6 }"
        placeholder="简单描述一下功能" />
    </n-form-item>
    <n-form-item label="详细文档" path="document">
      <n-input type="textarea" v-model:value="record.document" :autosize="{ minRows: 20, maxRows: 50 }"
        placeholder="在这里详细介绍功能" />
    </n-form-item>
    <n-form-item label="组件类型" path="category">
      <n-select v-model:value="record.category" :options="CATEGORY_OPTIONS" placeholder="选择组件类型" />
    </n-form-item>
    <n-form-item v-if="record.category === 'vue'" label="内置组件" path="vchart_uuid">
      <n-select v-model:value="record.vchart_uuid" :options="vueChartOptions" placeholder="选择内置组件" />
    </n-form-item>
    <n-form-item label="标签" path="tags">
      <DataTagSelector v-model:value="record.tags" :items="tagOptions" />
    </n-form-item>
  </n-form>
</template>
