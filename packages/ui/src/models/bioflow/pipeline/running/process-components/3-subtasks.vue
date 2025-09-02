<script setup lang="ts">
import { useInstRef } from '@bios/utils/vue'
import { X6Editor } from '../../x6-editor'
import { useSubtaskGenerator } from './subtask-generator'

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

const inst = useInstRef('inst', X6Editor)
const { store, setData } = useSubtaskGenerator()
const sampleStr = computed(() => store.repeatNames.join('-').replace('#', ''))
const guid = computed(() => `RunningSubtaskGraph-${store.pipeline.id}-${sampleStr.value}`)
watch([() => store.steps, () => store.feeds, () => store.files], setData, { immediate: true })

const validate = async () => {
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div>
    <X6Editor ref="inst" :key="guid" :steps="store.taskSteps" :guid="guid" :control-options="controlOptions" />
  </div>
</template>
