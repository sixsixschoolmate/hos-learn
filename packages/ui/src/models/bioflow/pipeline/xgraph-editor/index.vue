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

const onX6Event = (payload: { key: string; node?: XNode; edge?: XEdge }) => {
  const { key } = payload
  // 移动节点或者移动缩放画布时，更新本地存储
  if (key === 'node:moved' || key === 'translate') {
    x6.dump()
  } else if (key === 'node:added') {
    // 新增节点后，创建步骤对象
    const node = payload.node!
    node.data.step = store.pipe.createStep(node.data.module.id)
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
      <XGraphCore scene="default" :init="init" stencil @x6="onX6Event" />
    </template>
  </div>
</template>
