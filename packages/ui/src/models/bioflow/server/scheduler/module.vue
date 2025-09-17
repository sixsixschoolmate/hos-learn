<script setup lang="ts">
// 模块运行时
import { useStorage } from '@vueuse/core'
import { BrSugguestiveInput } from '@bios/ui-br'
import { useForm, SchedulerTypeOptions, filterOnScene } from './utils'

type ValueType = Partial<BPipelineResources & BStepResources>
const props = defineProps<{ value: ValueType }>()
const emit = defineEmits<{ (e: 'update:value', value: ValueType): void }>()

const { formInst, formData, formRules, isSlurm, coreStep, memStep, diskStep } = useForm<ValueType>(props)
const showSchedulerDetail = useStorage('bios-show-scheduler-detail', false)

const update = debounce(() => {
  const fd = cloneDeep(formData.value)
  // 模块任务的唯一子任务的线程数就是其任务图的核心数
  fd.snakemake_jobs = 1
  fd.snakemake_threads = -1
  emit('update:value', filterOnScene('module', fd))
}, 500)
watch(formData, update, { deep: true, immediate: true })

const getResources = () => filterOnScene("module", formData.value) as BPipelineResources & BStepResources
const getTaskResources = () => filterOnScene('task', formData.value) as BPipelineResources
const getSubtaskResources = () => filterOnScene('subtask', formData.value) as BStepResources
defineExpose({ getResources, getTaskResources, getSubtaskResources })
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
