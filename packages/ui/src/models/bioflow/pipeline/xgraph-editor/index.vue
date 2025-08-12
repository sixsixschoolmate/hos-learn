<script setup lang="ts">
import { XGraphCore } from './x6graph'
import { getStencilData } from './utils/stencil'
import { getSourceDataFromPipeline } from './utils/pipeline'
import { useX6GraphStore } from './store'


const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; }>()

const store = useX6GraphStore()
store.pipe.setup(props.pipeline, props.modules)

const x6data = useLocalStorage<any>('x6data', {})

const init = isEmpty(x6data.value)
  ? () => getSourceDataFromPipeline(store.pipe.pipeline, store.pipe.moduleQueryDict)
    .then(data => store.graphInstRef.fromJSON(data))
  : () => store.graphInstRef.fromJSON(x6data.value)

const stencil = getStencilData(store.pipe.modules)

provide('x6GraphStore', store)
// const gstore = inject('x6GraphStore') as X6GraphStore

function createStep(node: XNode) {
  node.data.step = store.pipe.createStep(node.data.module.id)
}

const getValidatedData = async () => {
  const data = store.graphInstRef.toJSON()
  x6data.value = data
  return { steps: store.pipe.pipeline.steps }
}
defineExpose({ getValidatedData })
</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="store.pipe.prepared">
      <XGraphCore scene="default" :init="init" :stencil="stencil" @node:added="createStep" />
    </template>
  </div>
</template>
