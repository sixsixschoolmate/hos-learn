<script setup lang="ts">
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import { PROCESS_COMPONENTS, type FileRow, type FeedInfo } from './process-components'
import { PROCESS_CODE, useProcessData } from './process'

interface Props {
  pipeline: BPipeline
  modules: BModule[]
  volumeTreeOptions?: BrFileTreeSelectProps
}
const props = defineProps<Props>()

type ProcData = {
  steps: BPipelineStep[]
  feeds: FeedInfo[]
  files: FileRow[]
}
const procData = shallowRef<ProcData>({
  steps: [],
  feeds: [],
  files: []
})
// watch(procData, d => console.log('procData = ', d), { deep: true })

const { options, confs } = useProcessData(PROCESS_COMPONENTS)
const compProps: Ref<NRecord<any>> = computed(() => ({
  // 步骤组件提供
  // steps: BPipelineStep[] 完整的流程步骤配置
  // feeds: FeedInfo[]      用户输入文件组配置
  // files: FileRow[]       基于默认样本(#merge,#default)的文件列表
  [PROCESS_CODE.STEPS]: {
    guid: `RunningStepGraph-${props.pipeline.id}`,
    steps: props.pipeline.steps,
    modules: props.modules
  },
  // 输入组件提供
  // files: FileRow[]       经过用户处理的文件列表
  [PROCESS_CODE.INPUTS]: {
    feeds: procData.value.feeds,
    files: procData.value.files,
    volumeTreeOptions: props.volumeTreeOptions
  },
  // 子任务组件提供
  // subtasks: BSubtask[]   完整的子任务配置
  [PROCESS_CODE.SUBTASKS]: {
    guid: `RunningSubtaskGraph-${props.pipeline.id}`,
    steps: procData.value.steps.length === 0 ? props.pipeline.steps : procData.value.steps,
  }
}))

const currentStepCode = ref<number>(PROCESS_CODE.STEPS)
const activatedCodes = ref<Set<number>>(new Set([PROCESS_CODE.STEPS]))
const onUpdateCurrentStepCode = async (code: number) => {
  // 第一个步骤可以直接进入
  if (code === 1) {
    currentStepCode.value = 1
    return
  }
  // 其余步骤需要验证前置步骤是否准备就绪
  const prevConf = confs[code - 1]
  try { await prevConf.validateAll() }
  catch (error) {
    BIOS.$message.error(`${error}`)
    return
  }
  // 进入该步骤
  for (let i = 1; i <= code; i++) {
    activatedCodes.value.add(i)
  }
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
    <div :style="styles.componentContainer">
      <template v-for="conf in confs" :key="conf.code">
        <component v-if="activatedCodes.has(currentStepCode)" v-show="conf.isActive(currentStepCode)"
          :is="conf.component" :ref="conf.setInst" v-model:value="procData" v-bind="compProps[conf.code]"
          class="w-full h-full" />
      </template>
    </div>
  </div>
</template>
