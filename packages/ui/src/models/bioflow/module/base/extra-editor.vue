<script setup lang="ts">
import { pick } from 'lodash'
import { diffObjects } from '@bios/utils/exjs'
import { BrSugguestiveInput } from '../../../../br-components'

const ALLOWED_FIELDS = ['fakestep']
const props = defineProps<{ record: BModule }>()
const origin = pick(props.record, ALLOWED_FIELDS)
const record = ref(cloneDeep(origin))
const formRef = ref()
const rules = {}
const getValidatedData = async () => {
  if (!formRef.value) return null
  let valid = true
  await formRef.value.validate().catch(() => valid = false)
  if (!valid) return null
  return diffObjects(origin, record.value)
}
defineExpose({ getValidatedData })
</script>

<template>
  <n-form ref="formRef" :model="record" :rules="rules" label-placement="left" :label-width="130">
    <n-form-item label="等价步骤名称" path="fakestep">
      <BrSugguestiveInput note="直接从模块运行时为任务设置虚拟的步骤名称，当需要与从流程启动的任务统一管理时可能会用到此选项。如果你不清楚此选项具体用途，请勿修改。">
        <n-input v-model:value="record.fakestep" placeholder="" />
      </BrSugguestiveInput>
    </n-form-item>
  </n-form>
</template>