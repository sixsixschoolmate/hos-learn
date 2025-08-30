<script setup lang="ts">
import { BrParamInput } from '@bios/ui-br'
import { ModuleParamLabel } from '../../module'

const props = defineProps<{
  value?: Record<string, any>
  params: BModuleParam[];
  includeOutputParams?: boolean
}>()
const emit = defineEmits<{
  (e: "update:value", value: Record<string, any>): void
}>()
const params = computed(() => {
  let pars = props.params.filter(d => !d.is_input)
  if (props.includeOutputParams) return pars
  return pars.filter(d => !d.is_output)
})
const defaultValues = computed(() => Object.fromEntries(params.value.map(p => [p.name, p.default])))

const formData = ref<{ [key: string]: any }>({ ...defaultValues.value, ...props.value })
watch(formData, () => { emit("update:value", { ...formData.value }) }, { deep: true })

const fromRules = computed(() => Object.fromEntries(params.value.map(p => {
  return [p.name, { required: p.required, message: `分析参数 ${p.name} 是必须的` }]
})))

const formInst = ref()
const validate = async () => {
  await formInst.value?.validate()
  return { ...formData.value }
}
defineExpose({ validate })
</script>

<template>
  <n-form v-if="params.length > 0" ref="formInst" :model="formData" :rules="fromRules">
    <template v-for="p in params" :key="p.name">
      <n-form-item :path="p.name">
        <template #label>
          <ModuleParamLabel :param="p" />
        </template>
        <BrParamInput v-model:value="formData[p.name]" :data-type="p.type" :comp-props="p.props" />
      </n-form-item>
    </template>
  </n-form>
  <n-alert v-else title="没有分析参数" type="info" :bordered="false" />
</template>
