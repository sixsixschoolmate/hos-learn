<script setup lang="ts">
// 流程运行时的子任务
import { BrSugguestiveInput } from '@bios/ui-br'
import { useForm, filterOnScene } from './utils'

type ValueType = Partial<BPipelineStepComputingResource>
const props = defineProps<{ value: ValueType }>()
const emit = defineEmits<{ (e: 'update:value', value: ValueType): void }>()

const { formInst, formData, formRules, coreStep, memStep, diskStep } = useForm<ValueType>(props)
watch(formData, fd => { emit('update:value', filterOnScene('subtask', fd)) }, { deep: true, immediate: true })

const getResources = () => filterOnScene('subtask', formData.value)
defineExpose({
  validate: () => Promise.resolve({ 'computing_resource': getResources() } as Partial<X6Step>),
  getResources
})
</script>

<template>
  <n-form ref="formInst" :rules="formRules" :model="formData">
    <n-form-item label="最多可占用核心数" path="snakemake_threads">
      <BrSugguestiveInput note="小于等于 0 时表示不限制子任务线程数（但还是会收到任务图的限制）">
        <n-input-number v-model:value="formData.snakemake_threads" :min="-1" :step="coreStep" placeholder=""
          class="w-full" />
      </BrSugguestiveInput>
    </n-form-item>
    <n-form-item label="最多可使用的内存 (单位: MB)" path="snakemake_mem_mb">
      <BrSugguestiveInput note="小于等于 0 时表示不限制内存">
        <n-input-number v-model:value="formData.snakemake_mem_mb" :min="-1" :step="memStep" placeholder="" />
      </BrSugguestiveInput>
    </n-form-item>
    <n-form-item label="最多可使用的磁盘空间 (单位: MB)" path="snakemake_disk_mb">
      <BrSugguestiveInput note="小于等于 0 时表示不限制磁盘空间">
        <n-input-number v-model:value="formData.snakemake_disk_mb" :min="-1" :step="diskStep" placeholder="" />
      </BrSugguestiveInput>
    </n-form-item>
    <n-form-item label="最长执行时间" path="snakemake_runtime">
      <BrSugguestiveInput note="默认单位为分钟, 其他可用单位有 ms, s, h, d, w, y">
        <n-input v-model:value="formData.snakemake_runtime" placeholder="" />
      </BrSugguestiveInput>
    </n-form-item>
  </n-form>
</template>
