<script setup lang="ts">
import { viewJsonData } from '@bios/utils'
import { PROCESS_COMPONENTS, type PipelineRunningData } from './process-components'
import { useProcessStore, type ProcessProps } from './process-components/store'
import { cleanRunningData, PROCESS_CODE, useProcessData } from './process'

const store = useProcessStore()
const props = defineProps<ProcessProps>()
const emit = defineEmits<{ (e: 'submit', data: PipelineRunningData): void }>()
store.init(props)

const { options, confs } = useProcessData(PROCESS_COMPONENTS)

const currentStepCode = ref<number>(PROCESS_CODE.STEPS)
const activatedCodes = ref<Set<number>>(new Set([PROCESS_CODE.STEPS]))
const onUpdateCurrentStepCode = async (code: number) => {
  // 第一个步骤无需验证可以直接进入
  if (code === 1) {
    currentStepCode.value = 1
    return
  }
  // 进入第 N 步时激活并验证所有前 N-1 个组件
  for (let i = 1; i < code; i++) {
    activatedCodes.value.add(i)
    await nextTick()
    try { await confs[i].validate() }
    catch (error) {
      currentStepCode.value = i
      BIOS.$message.error(`${error}`)
      return
    }
  }
  activatedCodes.value.add(code)
  currentStepCode.value = code
}

const styles: StyleDataSet = {
  componentContainer: {
    width: '100%',
    height: 'calc(100vh - 140px)'
  }
}

const onSubmit = (data: Partial<PipelineRunningData>) => {
  const reqdata = cleanRunningData({
    ...data,
    steps: store.pipeGraphSteps,
    subtasks: store.subtaskSteps,
    feeds: store.feeds,
    files: store.files,
    repeatNames: store.repeatNames,
  } as PipelineRunningData)
  if (reqdata.dev_enabled) {
    if (reqdata.dev_options!.print_only) {
      viewJsonData(reqdata, { action: 'save', saveAs: reqdata.name + '.json' })
      return
    }
  } else {
    delete reqdata.dev_options
  }
  emit('submit', reqdata)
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
          :ref="conf.setInst" class="w-full h-full" @submit="onSubmit" />
      </template>
    </div>
  </div>
</template>
