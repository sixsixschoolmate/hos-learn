<script setup lang="ts">
import { X6Editor } from '../../x6-editor'

interface Props {
  value: { steps: BPipelineStep[] }
  pipeline: BPipeline
  modules: BModule[]
}
const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'update:value', v: { steps: BPipelineStep[] }): void }>()

const controlOptions: Partial<X6ControlOption> = {
  disableLocalCache: true,
  disableStartNodeDetailOperations: true,
  disableEditStepNodeDetailBaseInfo: true,
  disableStencil: true,
  disableRemoveEdge: true,
  disableRemoveNode: true,
  disableEdgeContextMenu: true,
  disableEdgeClick: true,
  disableAddEdge: true,
}

const inst = ref()
const validate = async () => {
  const { steps } = await inst.value.getValidatedData()
  const data = props.value
  data.steps = steps
  emit('update:value', data)
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div>
    <X6Editor ref="inst" scene="run" :steps="pipeline.steps" :modules="modules"
      :uid="`RunningSubtasks-${pipeline.uuid}`" :control-options="controlOptions" />
  </div>
</template>
