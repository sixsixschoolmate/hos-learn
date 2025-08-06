<script setup lang="ts">
import { diffObjects } from '@bios/utils/exjs'
import { USUAL_RULES } from '@bios/utils/form'
import { BrSugguestiveInput } from '@bios/ui-br'
import { DataTagSelector } from '../../data-tag'

const ALLOWED_FIELDS = ['name', 'description', 'key', 'tags']

const props = defineProps<{ record: BChartPreload; mode: "create" | "edit", tagOptions: BDataTag[] }>()
const emit = defineEmits<{ (e: 'update:record', record: BChartPreload): void }>()

const origin = pick(props.record, ALLOWED_FIELDS)
const record = ref({ ...props.record })
watch(record, r => emit('update:record', { ...props.record, ...r }), { deep: true })

const formRef = ref()
const formRules = {
  name: USUAL_RULES.isaVariableString("名称"),
  key: USUAL_RULES.isaVariableString("Access Key "),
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
    <n-form-item label="Access Key" path="key">
      <BrSugguestiveInput note="创建后不能修改! 仅由字母、数字、下划线_组成, 且不能以数字开头, 建议格式: myScript">
        <n-input v-model:value="record.key" placeholder="" :disabled="mode === 'edit'" />
      </BrSugguestiveInput>
    </n-form-item>
    <n-form-item label="标签" path="tags">
      <DataTagSelector v-model:value="record.tags" :items="tagOptions" />
    </n-form-item>
  </n-form>
</template>
