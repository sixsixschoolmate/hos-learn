<script setup lang="ts">
import './setup'
import X6Board from './x6-board.vue'
import { useX6Cache } from './composables'
import { unwrapX6Edge } from './utils/x6-edge'

const config = useLocalStorage("bios-pipeline-x6-graph-config", { isDepFirst: true })
const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; }>()
// 流程的数据仓
const pipelineStore = useX6PipelineStore()
pipelineStore.init({ ...props, ...config.value })
// 图的数据仓
const graphStore = useX6GraphStore()
graphStore.init({ stencilData: pipelineStore.getStencilData() })
// 图的本地缓存
const cache = useX6Cache(props.pipeline.uuid, () => graphStore.graphInstRef)

const init = cache.hasCached()
  ? () => cache.load()
  : async () => {
    const data = await pipelineStore.getGraphData()
    graphStore.graphInstRef.fromJSON(data)
    cache.dump()
  }

const onX6Event = (payload: { key: string; graph: X6Graph; node?: X6Node; edge?: X6Edge }) => {
  const { key, graph } = payload
  if (key === 'node:added') {
    // 新增节点后，创建步骤对象
    const node = payload.node!
    node.data.step = pipelineStore.createStep(node.data)
  } else if (key === 'node:removed') {
    // 删除节点后，同时删除步骤对象
    const node = payload.node!
    pipelineStore.removeStep(node.data)
  } else if (key === 'edge:removed') {
    // 删除边后，更新步骤对象的依赖关系
    const { sourceStep, targetStep } = unwrapX6Edge(graph, payload.edge!)
    targetStep.dependencies = targetStep.dependencies.filter(dep => {
      return dep.prev.uuid !== sourceStep!.uuid
    })
    const index = pipelineStore.findStepIndexByUUID(targetStep.uuid)!
    pipelineStore.steps.splice(index, 1, targetStep)
  } else if (key === 'edge:connected') {
    // 新建边后，更新步骤对象的依赖关系
    const { sourceNodeData, sourceStep, targetStep, sourceOutput, targetParam } = unwrapX6Edge(graph, payload.edge!)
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

    const index = pipelineStore.findStepIndexByUUID(targetStep.uuid)!
    pipelineStore.steps.splice(index, 1, targetStep)
  }
}

const onResetCached = () => {
  cache.clear()
  BIOS.reload(1)
}

const onChangeDepFirst = (val: boolean) => {
  cache.clear()
  pipelineStore.init({ ...props, isDepFirst: val })
  BIOS.reload(1)
}

defineExpose({
  getValidatedData: async () => {
    cache.dump()
    return { steps: pipelineStore.steps }
  }
})
</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="pipelineStore.prepared">
      <X6Board scene="default" stencil :init="init" :dump="cache.dump" @x6="onX6Event" />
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
