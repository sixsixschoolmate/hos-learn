<script setup lang="ts">
import './x6-types'
import X6Board from './x6-board.vue'
import { getSourceDataFromPipeline } from './utils/pipeline'
import { useX6GraphStore } from './store'
import { useLocalX6Data } from './utils/local'
import { deconstructEdge } from './utils/x6-edge'

const store = useX6GraphStore()
provide('x6GraphStore', store)
// const gstore = inject('x6GraphStore') as X6GraphStore

const config = useLocalStorage("bios-pipeline-xgraph-config", { isDepFirst: true })

type Options = {}
const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; options?: Options }>()
store.pipe.setup({ ...props, isDepFirst: config.value.isDepFirst })

const x6 = useLocalX6Data(props.pipeline.uuid, () => store.graphInstRef)

const init = x6.data.value.cells
  ? () => x6.load()
  : async () => {
    const graph = store.graphInstRef
    const data = await getSourceDataFromPipeline(store.pipe.pipeline, store.pipe.moduleQueryDict)
    graph.fromJSON(data)
    x6.dump()
  }

const onX6Event = (payload: { key: string; graph: X6Graph; node?: X6Node; edge?: X6Edge }) => {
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
    const { sourceStep, targetStep } = deconstructEdge(graph, payload.edge!)
    targetStep.dependencies = targetStep.dependencies.filter(dep => {
      return dep.prev.uuid !== sourceStep!.uuid
    })
    const steps = store.pipe.pipeline.steps
    const index = steps.findIndex(d => d.uuid === targetStep.uuid)!
    steps.splice(index, 1, targetStep)
  } else if (key === 'edge:connected') {
    // 新建边后，更新步骤对象的依赖关系
    const { sourceNodeData, sourceStep, targetStep, sourceOutput, targetParam } = deconstructEdge(graph, payload.edge!)
    if (sourceNodeData.isStartNode) { }
    else {
      targetStep.dependencies.push({
        prev: sourceStep!,
        outkey: sourceOutput!,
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

const onResetCached = () => {
  x6.clear()
  BIOS.reload(1)
}

const onChangeDepFirst = (val: boolean) => {
  x6.clear()
  store.pipe.setup({ ...props, isDepFirst: val })
  BIOS.reload(1)
}

defineExpose({
  getValidatedData: async () => {
    x6.dump()
    return { steps: store.pipe.pipeline.steps }
  }
})
</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="store.pipe.prepared">
      <X6Board scene="default" stencil :init="init" :dump="x6.dump" @x6="onX6Event" />
    </template>
    <Teleport to="#teleport-pipeline-xgraph-editor-operations" defer>
      <n-popover>
        <template #trigger>
          <n-button type="warning" class="mr-2">
            <i-ep-warn-triangle-filled />
            重载页面
          </n-button>
        </template>
        <div class="p-2 fy-l sy-2">
          <n-button text size="large" @click="onResetCached">
            <i-ep-warn-triangle-filled class="mr-2" />
            <span>重置缓存, 恢复为默认状态</span>
          </n-button>
          <n-checkbox size="large" v-model:checked="config.isDepFirst" @update:checked="onChangeDepFirst">
            依赖与用户输入同时存在时, 依赖优先
          </n-checkbox>
        </div>
      </n-popover>
    </Teleport>
  </div>
</template>
