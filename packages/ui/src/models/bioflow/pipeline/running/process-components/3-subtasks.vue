<script setup lang="ts">
import { X6Editor } from '../../x6-editor'
import { useProcessStore } from './store'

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

const store = useProcessStore()
const guid = computed(() => `RunningSubtaskGraph-${store.pipeline.id}`)
const viewedSteps = computed(() => store.steps.length > 0 ? store.steps : store.pipeline.steps)

const inst = ref()
const validate = async () => {
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div>
    <X6Editor ref="inst" :steps="viewedSteps" :guid="guid" :control-options="controlOptions" />
  </div>
</template>
