<script setup lang="ts">
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import { PROCESS_COMPONENTS } from './process-components'
import { PROCESS_CODE, useProcessData } from './process'

interface Props {
  pipeline: BPipeline
  modules: BModule[]
  volumeTreeOptions?: BrFileTreeSelectProps
}
const props = defineProps<Props>()

const { options, confs } = useProcessData(PROCESS_COMPONENTS)
const compProps: NRecord<any> = {
  [PROCESS_CODE.STEPS]: {
    pipeline: props.pipeline,
    modules: props.modules
  },
  [PROCESS_CODE.INPUTS]: {
    feeds: [
      { name: "fq1", type: "repeat" },
      { name: "fq2", type: "repeat" },
      { name: "tree_ref", type: "merge" },
      { name: "tree_db", type: "merge" },
    ],
    volumeTreeOptions: props.volumeTreeOptions
  },
  [PROCESS_CODE.SUBTASKS]: {
    pipeline: props.pipeline,
    modules: props.modules
  }
}

const procData = ref({
  steps: [] as BPipelineStep[],
  files: [
    {
      "Repeat": "#merge",
      "Feed": "tree_ref",
      "FilePath": "________"
    },
    {
      "Repeat": "#merge",
      "Feed": "tree_db",
      "FilePath": "________"
    },
    {
      "Repeat": "aaa",
      "Feed": "fq1",
      "FilePath": "________"
    },
    {
      "Repeat": "aaa",
      "Feed": "fq2",
      "FilePath": "________"
    },
    {
      "Repeat": "bbb",
      "Feed": "fq1",
      "FilePath": "________"
    },
    {
      "Repeat": "bbb",
      "Feed": "fq2",
      "FilePath": "________"
    }
  ]
})
watch(procData, d => console.log(d), { deep: true })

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
  currentStepCode.value = code
  for (let i = 1; i <= code; i++) {
    activatedCodes.value.add(i)
  }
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
