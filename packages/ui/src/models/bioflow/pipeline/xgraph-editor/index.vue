<script setup lang="ts">
import { XGraphCore } from './xgraph-core'
import { useX6GraphStore, getStencilData, getGraphData } from './xgraph-core/store'

const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; }>()

const store = useX6GraphStore()
store.pipe.setup(props.pipeline, props.modules)

const { nodes, edges } = getGraphData(store.pipe.pipeline.steps, store.pipe.moduleQueryDict)
const stencil = getStencilData(store.pipe.modules)

provide('x6GraphStore', store)
// const gstore = inject('x6GraphStore') as X6GraphStore

function createStep(node: XNode) {
  node.data.step = store.pipe.createStep(node.data.module.id)
}
</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="store.pipe.prepared">
      <XGraphCore scene="default" :nodes="nodes" :edges="edges" :stencil="stencil" @node:added="createStep" />
    </template>
  </div>
</template>
