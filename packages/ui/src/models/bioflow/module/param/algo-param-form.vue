<script setup lang="ts">
import { BrParamInput } from '@bios/ui-br'
import { ModuleParamLabel } from '../../module'

const props = defineProps<{
  data: BModuleParam[];
  includeOutputParams?: boolean
}>()
const params = computed(() => {
  let pars = props.data.filter(d => !d.is_input)
  if (props.includeOutputParams) return pars
  return pars.filter(d => !d.is_output)
})

const form = ref<{ [key: string]: any }>({})
watch(params, ds => ds.forEach(d => { form.value[d.name] = d.default }), { immediate: true })

const fromRules = computed(() => Object.fromEntries(params.value.map(p => {
  return [p.name, { required: p.required, message: `分析参数 ${p.name} 是必须的` }]
})))

const formInst = ref()
const validate = async () => {
  await formInst.value?.validate()
  return { ...form.value }
}
defineExpose({ validate })
</script>

<template>
  <n-form v-if="params.length > 0" ref="formInst" :model="form" :rules="fromRules">
    <template v-for="p in params" :key="p.name">
      <n-form-item :path="p.name">
        <template #label>
          <ModuleParamLabel :param="p" />
        </template>
        <BrParamInput v-model:value="form[p.name]" :data-type="p.type" :comp-props="p.props" />
      </n-form-item>
    </template>
  </n-form>
  <n-alert v-else title="没有分析参数" type="info" :bordered="false" />
</template>
