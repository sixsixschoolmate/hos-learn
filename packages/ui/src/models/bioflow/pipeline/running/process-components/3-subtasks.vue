<script setup lang="ts">
import { X6Editor } from '../../x6-editor'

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

type ModelType = {
}
const props = defineProps<{
  value: ModelType
  guid: string
  steps: BPipelineStep[]
}>()
const emit = defineEmits<{
  (e: 'update:value', v: ModelType): void
}>()
watch(() => props.steps, v => console.log(v))

const inst = ref()
const validate = async () => {
  // const { steps } = await inst.value.getValidatedData()
  const data = props.value
  // data.steps = steps
  emit('update:value', data)
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div>
    <X6Editor ref="inst" :steps="steps" :guid="guid" :control-options="controlOptions" />
  </div>
</template>
