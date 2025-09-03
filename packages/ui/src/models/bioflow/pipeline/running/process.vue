<script setup lang="ts">
import { PROCESS_COMPONENTS } from './process-components'
import { useProcessStore, type ProcessProps } from './process-components/store'
import { PROCESS_CODE, useProcessData } from './process'

const store = useProcessStore()
const props = defineProps<ProcessProps>()
const emit = defineEmits<{ (e: 'submit', data: any): void }>()
store.init(props)

/** 
 * 各个组件提供的数据:
 * 1. 步骤组件提供
 *  - steps: BPipelineStep[] 完整的流程步骤配置
 *  - feeds: FeedInfo[]      用户输入文件组配置
 *  - files: FileRow[]       基于默认样本(#merge,#default)的文件列表
 * 2. 输入组件提供
 *  - files: FileRow[]       经过用户处理的文件列表
 * 3. 子任务组件提供
 *  - subtasks: BSubtask[]   完整的子任务配置
 */
const { options, confs } = useProcessData(PROCESS_COMPONENTS)

const currentStepCode = ref<number>(PROCESS_CODE.STEPS)
const activatedCodes = ref<Set<number>>(new Set([PROCESS_CODE.STEPS]))
const onUpdateCurrentStepCode = async (code: number) => {
  // 进入第 N 步时激活所有前 N 个组件
  for (let i = 1; i <= code; i++) {
    activatedCodes.value.add(i)
  }
  // 第一个步骤无需验证可以直接进入
  if (code === 1) {
    currentStepCode.value = 1
    return
  }
  // 从第 2 个步骤开始需要验证自身及前置所有步骤是否就绪
  const prevConf = confs[code - 1]
  try { await prevConf.validateAll() }
  catch (error) {
    BIOS.$message.error(`${error}`)
    return
  }
  // 自身及前置所有步骤就绪时
  currentStepCode.value = code
}

const styles: StyleDataSet = {
  componentContainer: {
    width: '100%',
    height: 'calc(100vh - 140px)'
  }
}
</script>

<template>
  <div>
    <n-steps class="h-60px" :current="currentStepCode" status="process" size="small"
      @update:current="v => onUpdateCurrentStepCode(v)">
      <template v-for="pd in options" :key="pd.code">
        <n-step :title="pd.title" :description="pd.description" />
      </template>
    </n-steps>
    <n-divider style="margin: 0; margin-bottom: 4px;" />
    <div v-if="store.inited" :style="styles.componentContainer">
      <template v-for="conf in confs" :key="conf.code">
        <component v-if="activatedCodes.has(conf.code)" v-show="conf.isActive(currentStepCode)" :is="conf.component"
          :ref="conf.setInst" class="w-full h-full" @submit="(data: any) => emit('submit', data)" />
      </template>
    </div>
  </div>
</template>
