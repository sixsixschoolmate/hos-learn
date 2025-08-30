<script setup lang="ts">
import { PROCESS_CODE, useProcessData } from './running-process'
import { COMPONENTS } from './process-sections'

interface Props {
  pipeline: BPipeline
}
// const props = 
defineProps<Props>()

const { options, confs } = useProcessData(COMPONENTS)

const currentStepCode = ref<number>(PROCESS_CODE.STEPS)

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
    <div :style="styles.componentContainer" class=" bg-gray-50">
      <template v-for="conf in confs" :key="conf.code">
        <component v-show="conf.isActive(currentStepCode)" :is="conf.component" :ref="conf.setInst"
          class="w-full h-full" />
      </template>
    </div>
  </div>
</template>
