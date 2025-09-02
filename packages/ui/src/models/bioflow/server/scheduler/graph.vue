<script setup lang="ts">
// 流程运行时的任务图
import { useStorage } from '@vueuse/core'
import { BrSugguestiveInput } from '@bios/ui-br'
import { useForm, SchedulerTypeOptions, filterOnScene } from './utils'

type ValueType = Partial<BPipelineComputingResource>
const props = defineProps<{ value: ValueType }>()
const emit = defineEmits<{ (e: 'update:value', value: ValueType): void }>()

const { formInst, formData, formRules, isSlurm, coreStep } = useForm<ValueType>(props)
const showSchedulerDetail = useStorage('bios-show-scheduler-detail', false)

watch(formData, fd => { emit('update:value', filterOnScene('graph', fd)) }, { deep: true, immediate: true })

defineExpose({ getResources: () => filterOnScene('graph', formData.value) })
</script>

<template>
  <n-form ref="formInst" :rules="formRules" :model="formData">
    <n-form-item label="选择作业调度器" path="scheduler">
      <n-radio-group v-model:value="formData.scheduler">
        <template v-for="mode in SchedulerTypeOptions" :key="mode.value">
          <n-radio-button :value="mode.value">
            <div class="w-150px fx-c">{{ mode.label }}</div>
          </n-radio-button>
        </template>
      </n-radio-group>
      <n-button type="info" class="ml-4" @click="showSchedulerDetail = !showSchedulerDetail">
        {{ showSchedulerDetail ? '隐藏' : '显示' }}详细配置
      </n-button>
    </n-form-item>
    <n-collapse-transition :show="showSchedulerDetail">
      <n-card embedded>
        <n-form-item label="最多可占用核心数" path="snakemake_cores">
          <n-input-number v-model:value="formData.snakemake_cores" :min="1" :step="coreStep" placeholder=""
            class="w-full" />
        </n-form-item>
        <n-form-item label="最大并行作业数" path="snakemake_jobs">
          <n-input-number v-model:value="formData.snakemake_jobs" :min="1" :step="1" placeholder="" class="w-full" />
        </n-form-item>
        <template v-if="isSlurm">
          <n-form-item label="SLURM 用户角色" path="slurm_account">
            <BrSugguestiveInput note="您可使用的 SLURM 账户，一般无需修改">
              <n-input v-model:value="formData.slurm_account" placeholder="" />
            </BrSugguestiveInput>
          </n-form-item>
          <n-form-item label="SLURM 计算对列" path="slurm_partition">
            <BrSugguestiveInput note="您可使用的 SLURM 队列，一般无需修改">
              <n-input v-model:value="formData.slurm_partition" placeholder="" />
            </BrSugguestiveInput>
          </n-form-item>
        </template>
      </n-card>
    </n-collapse-transition>
  </n-form>
</template>
