<script setup lang="ts">
import { PROCESS_COMPONENTS } from './process-components/list'
import { useProcessStore, type ProcessProps } from './process-components/store'
import { makeUploadTask, PROCESS_CODE, useProcessData } from './process'
import type { SubmitPayload } from './start-board'

const store = useProcessStore()
const props = defineProps<ProcessProps>()
const emit = defineEmits<{ (e: 'submit', data: BTaskUpload): void }>()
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

const onSubmit = (payload: SubmitPayload) => {
  const basePipeline = store.pipeline
  const project = props.project ?? basePipeline.project
  const reqdata = makeUploadTask({
    ...payload, // name, dev_enabled, dev_options
    label: payload.name,
    resources: payload.resources as BPipelineResources,
    steps: store.pipelineGraphSteps,
    subtasks: store.getFinalUploadedSubtaskList(),
    feeds: store.feeds,
    files: store.files,
    samples: store.repeatNames.map(repeat => ({ repeat, name: repeat })),
    // meta
    uuid: BIOS.uuid(), // 分配一个唯一的 UUID (如果后端冲突，则直接替换)
    tags: basePipeline.tags, // 与起始流程标签一致
    server_id: -1, // 由应用补充服务器 ID
    // 基于流程的任务: 22 项目内; 20 全局
    type: project ? 22 : 20,
    columns: basePipeline.columns,
    templates: basePipeline.templates,
    project_uuid: project?.uuid ?? null,
    description: `BioFlow task from pipeline template ${basePipeline.name} (${basePipeline.uuid})`,
    x6data: null, // 子任务图的位置数据
  })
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
