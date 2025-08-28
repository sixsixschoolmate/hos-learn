<script setup lang="ts">
import { BrModalableFileSelect } from '@bios/ui-br'
import type { BrUploadedFileOrList, BrFileTreeSelectProps } from '@bios/ui-br'
import { ModuleParamLabel } from '../../../module'

interface Props {
  params: BModuleParam[]
  value: { [param: string]: BrUploadedFileOrList }
  treeOptions: BrFileTreeSelectProps
}
const props = defineProps<Props>()

/** 
 * 判断参数是否为多文件输入:
 * 1. 显式：参数可以接受多个用户输入
 * 2. 隐式：参数类型以 list 结尾（mflist, mvlist, arglist）
 */
const isMultiple = (param: BModuleParam) => !!param.is_multi_feeds || param.type.endsWith('list')
// const isMultiple = (_: BModuleParam) => true

const formData = ref<Props['value']>(Object.fromEntries(props.params.map(p => [p.name, isMultiple(p) ? [] : null])))
const formRules = Object.fromEntries(props.params.map(p => [p.name, {
  required: p.required, message: '该输入参数为必须输入，至少需要提供一个文件或者路径'
}]))
const formInst = ref()


const getValidatedData = async () => {
  await formInst.value?.validate()
  return formData.value
}
defineExpose({ getValidatedData })
</script>

<template>
  <n-form ref="formInst" :model="formData" :rules="formRules" require-mark-placement="left">
    <template v-for="param in params" :key="param.name">
      <n-form-item :path="param.name" class="mb-1">
        <template #label>
          <ModuleParamLabel :param="param" />
        </template>
        <BrModalableFileSelect v-model:value="formData[param.name]" :multiple="isMultiple(param)" uploadable inputable
          selectable :tree-options="treeOptions" />
      </n-form-item>
    </template>
  </n-form>
</template>
