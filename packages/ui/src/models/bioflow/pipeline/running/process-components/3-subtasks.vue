<script setup lang="ts">
import { IRefresh } from '@bios/ui-br/iconset1'
import { useInstRef, useSettableRef } from '@bios/utils/vue'
import { X6Editor } from '../../x6-editor'
import { useSubtaskGenerator } from './subtask-graph'

const controlOptions: Partial<X6ControlOption> = {
  disableLocalCache: true,
  disableStartNodeDetailOperations: true,
  disableEditStepNodeDetailBaseInfo: true,
  disableStencil: true,
  disableRemoveEdge: true,
  // disableRemoveNode: true,
  disableEdgeContextMenu: true,
  disableEdgeClick: true,
  disableAddEdge: true,
}

const { store, setData } = useSubtaskGenerator()
const { data: guid, setData: updateGuid } = useSettableRef(() => `RunningSubtaskGraph-${Date.now()}`)
const virtualPipeline = computed<X6Pipeline>(() => ({ steps: store.taskGraphSteps, x6data: null }))

// 用奇怪的方式修复了第三步打开步骤详情时任务图偶尔刷新的问题
const update = () => {
  setData()
  updateGuid()
  const cd = { np: store.pipelineGraphSteps.length, nt: store.taskGraphSteps.length }
  console.info(`Update subtask graph with GUID: ${guid.value} (${cd.np} pipeline steps, ${cd.nt} subtask steps)`)
}
update()
watch(() => store.files, update, { deep: true })
watch(() => store.pipelineGraphSteps, (na, oa) => {
  const nsize = JSON.stringify(na ?? "").length
  const osize = JSON.stringify(oa ?? "").length
  if (nsize !== osize) update()
}, { deep: true })

const inst = useInstRef('inst', X6Editor)
const validate = async () => {
  const res = await BIOS.await(inst.value.getDataAsync)
  const steps = res.steps as BSubtaskUpload[]

  type ErrorItem = { step: BSubtaskUpload, param: BModuleParam, message: string }
  const errors: ErrorItem[] = []
  steps.forEach(step => {
    step.module.params.forEach(param => {
      const addError = (message: string) => errors.push({ step, param, message })
      if (param.is_input) { }
      else if (param.is_output) { }
      else {
        const info = step.params.find(x => x.name === param.name)
        if (param.required) {
          const adderr = () => addError(`${step.name}.${param.name} 是必须参数, 但是没有指定有效的参数值`)
          if (info === undefined) adderr()
          else if (param.type === 'str' && isEmpty(info.value)) adderr()
          else if (param.type.endsWith('list') && info.value.length === 0) adderr()
        }
      }
    })
  })

  if (errors.length > 0) {
    return Promise.reject("第 3 步未就绪, 请参考页面提示解决问题")
  }

  if (steps.length === 0) {
    return Promise.reject("第 3 步未就绪, 请检查或者等待子任务生成")
  }
  store.taskSteps = steps
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div>
    <div class="fixed right-20px z-100">
      <n-button size="small" type="info" @click="update">
        <IRefresh />刷新
      </n-button>
    </div>
    <X6Editor ref="inst" :key="guid" :pipeline="virtualPipeline" :guid="guid" :control-options="controlOptions" />
  </div>
</template>
