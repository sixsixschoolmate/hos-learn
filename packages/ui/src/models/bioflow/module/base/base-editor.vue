<script setup lang="ts" name="ModuleBaseEditor">
import { pick } from 'lodash'
import { NForm } from 'naive-ui'
import { diffObjects } from '@bios/utils/exjs'
import { BrSugguestiveInput } from '../../../../br-components'
import { DataTagSelector } from '../../../data-tag'

const ALLOWED_FIELDS = ['name', 'description', 'document', 'tags', 'executor']

const props = defineProps<{ record: BModule; tagOptions: BDataTag[] }>()
const emit = defineEmits<{ (e: 'update:record', record: BModule): void }>()

const origin = pick(props.record, ALLOWED_FIELDS)
const record = ref(cloneDeep(origin))
watch(record, r => emit('update:record', { ...props.record, ...r }), { deep: true })

const formRef = ref<InstanceType<typeof NForm>>()
const rules = {
  name: {
    required: true,
    validator(_rule: unknown, value: string) {
      if (!value) return new Error('模块名称不能为空')
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) return new Error('请输入合法的名称')
      return true
    },
  },
  executor: {
    required: true,
    validator: () => {
      if (!record.value.executor) return new Error('请输入或选择主程序')
      return true
    },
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
  <n-form ref="formRef" :model="record" :rules="rules" label-placement="left" :label-width="130">
    <n-form-item label="模块名称" path="name">
      <BrSugguestiveInput note="模块名称仅由字母、数字、下划线_组成, 且不能以数字开头, 建议格式: MyModuleName">
        <n-input v-model:value="record.name" placeholder="输入模块名称" />
      </BrSugguestiveInput>
    </n-form-item>
    <n-form-item label="简要描述" path="description">
      <n-input type="textarea" v-model:value="record.description" :autosize="{ minRows: 3, maxRows: 6 }"
        placeholder="简单描述一下模块的功能" />
    </n-form-item>
    <n-form-item label="详细文档" path="document">
      <n-input type="textarea" v-model:value="record.document" :autosize="{ minRows: 5, maxRows: 30 }"
        placeholder="在这里详细介绍本模块的功能" />
    </n-form-item>
    <n-form-item label="标签" path="tags">
      <DataTagSelector v-model:value="record.tags" :items="tagOptions" />
    </n-form-item>
    <n-form-item label="主程序" path="executor">
      <n-input v-model:value="record.executor" placeholder="选择或输入主程序" />
    </n-form-item>
  </n-form>
</template>