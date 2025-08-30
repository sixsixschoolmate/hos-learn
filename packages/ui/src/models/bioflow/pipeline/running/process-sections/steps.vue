<script setup lang="ts">
import { X6Editor } from '../../x6-editor'

interface Props {
  value: { steps: BPipelineStep[] }
  pipeline: BPipeline
  modules: BModule[]
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:value', v: { steps: BPipelineStep[] }): void
}>()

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
    <div id="teleport-pipeline-xgraph-editor-operations" class="fixed right-0 z-100"></div>
    <X6Editor ref="inst" scene="run" :pipeline="pipeline" :modules="modules" />
  </div>
</template>
