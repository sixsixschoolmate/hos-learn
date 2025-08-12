<script setup lang="ts">
import { XGraphCore } from './x6graph'
import { getSourceDataFromPipeline } from './utils/pipeline'
import { useX6GraphStore } from './store'
import { useLocalX6Data } from './utils/local'

const store = useX6GraphStore()
provide('x6GraphStore', store)
// const gstore = inject('x6GraphStore') as X6GraphStore

const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; }>()
store.pipe.setup(props.pipeline, props.modules)

const x6 = useLocalX6Data(props.pipeline.uuid, () => store.graphInstRef)

const init = x6.data.value.cells
  ? () => x6.load()
  : async () => {
    const graph = store.graphInstRef
    const data = await getSourceDataFromPipeline(store.pipe.pipeline, store.pipe.moduleQueryDict)
    graph.fromJSON(data)
    x6.dump()
  }

const onX6Event = (payload: { key: string; graph: XGraph; node?: XNode; edge?: XEdge }) => {
  const { key, graph } = payload
  if (key === 'node:added') {
    // 新增节点后，创建步骤对象
    const node = payload.node!
    node.data.step = store.pipe.createStep(node.data)
  } else if (key === 'node:removed') {
    // 删除节点后，同时删除步骤对象
    const node = payload.node!
    store.pipe.removeStep(node.data)
  } else if (key === 'edge:removed') {
    // 删除边后，更新步骤对象的依赖关系
    const edge = payload.edge!
    const sourceNode = graph.getCellById(edge.data.sourceNodeId) as XNode
    const targetNode = graph.getCellById(edge.data.targetNodeId) as XNode
    const sourceStep = sourceNode.data.step! as BPipelineStep
    const targetStep = targetNode.data.step! as BPipelineStep
    targetStep.dependencies = targetStep.dependencies.filter(dep => {
      return dep.prev.uuid !== sourceStep.uuid
    })
    const steps = store.pipe.pipeline.steps
    const index = steps.findIndex(d => d.uuid === targetStep.uuid)!
    steps.splice(index, 1, targetStep)
  } else if (key === 'edge:connected') {
    // 新建边后，更新步骤对象的依赖关系
    const edge = payload.edge!
    const sourceNode = graph.getCellById(edge.data.sourceNodeId) as XNode
    const targetNode = graph.getCellById(edge.data.targetNodeId) as XNode
    const sourceStep = sourceNode.data.step! as BPipelineStep
    const targetStep = targetNode.data.step! as BPipelineStep
    const sourcePortId = edge.getSourcePortId()!
    const targetPortId = edge.getTargetPortId()!
    const targetParam = targetStep.module.params.find(d => d.name === targetPortId)!

    if (targetNode.data.isFromStartNode) { }
    else {
      const sourceOutput = sourceStep.module.outputs.find(d => d.name === sourcePortId)!
      targetStep.dependencies.push({
        prev: sourceStep,
        outkey: sourceOutput,
        inkey: targetParam,
        adapter_code: "",
        adapter_type: 1,
      })
    }

    const steps = store.pipe.pipeline.steps
    const index = steps.findIndex(d => d.uuid === targetStep.uuid)!
    steps.splice(index, 1, targetStep)
  }
}

defineExpose({
  reset: () => {
    x6.clear()
    BIOS.reload(1)
  },
  getValidatedData: async () => {
    x6.dump()
    return { steps: store.pipe.pipeline.steps }
  }
})

</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="store.pipe.prepared">
      <XGraphCore scene="default" stencil :init="init" :dump="x6.dump" @x6="onX6Event" />
    </template>
  </div>
</template>
