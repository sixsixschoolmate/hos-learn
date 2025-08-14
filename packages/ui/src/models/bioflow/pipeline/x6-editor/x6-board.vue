<script lang="ts">
const isEquivalentEdge = (x: any, y: any) => x.source.cell === y.source.cell && x.source.port === y.source.port && x.target.cell === y.target.cell && x.target.port === y.target.port
</script>

<script setup lang="ts">
import { getTeleport } from '@antv/x6-vue-shape'
import { eventEmitter } from '@bios/utils/event'

import { uuidv4 } from '@bios/utils/exjs'
import { unwrapX6Edge } from './utils/x6-edge'
import graphUtils from './utils/x6-graph'
import { NodeDetailCard } from './x6-node-detail-card'
import { NodeContextMenu, EdgeContextMenu } from './x6-cell-context-menu'
import { registerCustomNodes } from './x6-custom-nodes'

// import { SETTINGS } from './context-menu'
// import StepSetting from './step-settings.vue'

registerCustomNodes()

interface Props {
  scene: 'default' | 'running'
  /** 初始化画布的异步函数 */
  init: () => void
  /** 是否启用侧边拖拽库 */
  stencil?: boolean
  dump: () => void
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'x6', payload: { key: string; graph: X6Graph; node?: X6Node; edge?: X6Edge }): void
}>()
const { scene } = props

const TeleportContainer = getTeleport()

const graphContainerId = uuidv4() // 图形组件挂载点的ID
const stencilContainerId = uuidv4() // 拖拽库组件挂载点的ID

const graphInstRef = shallowRef<X6Graph>()
const pipelineStore = useX6PipelineStore()
const graphStore = useX6GraphStore()

onMounted(async () => {
  const el = document.getElementById(graphContainerId) as HTMLElement
  const graph = graphStore.createGraph(el)
  graphInstRef.value = graph
  props.init()

  const dump = debounce(props.dump, 500)

  graph.on('blank:click', () => {
    graphUtils.NODE.openContextMenu.undo()
    graphUtils.EDGE.activate.undo(graph)
    graphUtils.EDGE.openContextMenu.undo()
  })
  graph.on('translate', () => dump())
  graph.on('node:moved', () => dump())
  // graph.on('node:click', ({ node }) => emit('x6', { key: 'node:click', node }))
  graph.on('node:removed', ({ node }) => emit('x6', { key: 'node:removed', graph, node }))
  graph.on('node:added', ({ node }) => {
    // 新增节点后新增步骤
    const step = pipelineStore.createStep(node.data)
    node.data.step = step
  })
  graph.on('node:contextmenu', ({ node, e }) => {
    graphUtils.NODE.openContextMenu.do(graph, node, { event: e, scene })
    emit('x6', { key: 'node:contextmenu', graph, node })
  })
  graph.on('edge:contextmenu', ({ edge, e }) => {
    graphUtils.EDGE.activate.do(graph, edge)
    graphUtils.EDGE.openContextMenu.do(graph, edge, { event: e, scene })
    emit('x6', { key: 'edge:contextmenu', graph, edge })
  })
  graph.on('edge:click', ({ edge }) => {
    graphUtils.EDGE.activate.do(graph, edge)
    emit('x6', { key: 'edge:click', graph, edge })
  })
  graph.on('edge:connected', ({ isNew, edge }) => {
    if (!isNew) return
    // 检测是否是重复的边: 新建重复边时手动移除重复的边，此时不应该向父组件发出 edge:removed
    const numRepeated = graph.getEdges().filter(x => isEquivalentEdge(x, edge)).length
    if (numRepeated > 1) {
      graphStore.updateEdgeData(edge, { stopRemovedPropagation: true })
      graph.removeEdge(edge)
      return
    }
    // 正常创建的边
    const {
      sourceNodeId, targetNodeId,
      sourceNode, targetNode,
      sourceNodeData, targetNodeData,
      sourceStep,
      sourceOutput, targetParam
    } = unwrapX6Edge(graph, edge)
    const data: X6EdgeData = {
      sourceNodeId, targetNodeId,
      isFromStartNode: sourceNodeData.isStartNode,
      sourceOutput: sourceOutput!,
      targetParam: targetParam!,
      disabled: sourceNodeData.disabled || targetNodeData.disabled,
      dependency: {
        prev: sourceStep!,
        outkey: sourceOutput!,
        inkey: targetParam!,
        adapter_type: 1,
        adapter_code: '',
      }
    }
    graphStore.updateEdgeData(edge, data)
    if (!data.isFromStartNode) {
      if (!sourceNodeData.children?.includes(targetNode.id)) {
        sourceNode.data.children.push(targetNode.id)
      }
      if (data.disabled) {
        graphStore.setEdgeDisabled(edge, true)
      }
    }
    emit('x6', { key: 'edge:connected', graph, edge })
  })
  graph.on('edge:removed', ({ edge }) => {
    // checked 边被删除 (graph.removeEdge 被调用) 后执行
    // 从输入端点拉箭头出去到空白处会触发这个事件
    if (edge.data === undefined) return
    // 拉重复边时会手动移除重复的边，从而触发这个事件，使用一个标志位阻止事件向父组件冒泡
    if ((edge.data as X6EdgeData).stopRemovedPropagation) return
    // 边的两端的节点都必须要存在，才是一个合法的边
    const { source, target } = edge as X6EdgeMeta
    if (!source!.cell || !target!.cell) return
    graphUtils.EDGE.activate.undo(graph)
    emit('x6', { key: 'edge:removed', graph, edge })
  })
  graph.bindKey('backspace', () => {
    // checked 通过退格键移除节点或者边
    const cells = graph.getSelectedCells()
    if (cells.length === 0) console.warn('[0x06dce8ea] 退格键事件非预期出发, 未选中任何节点或边')
    else if (cells[0].isNode()) graph.removeNode(cells[0].id)
    else graph.removeEdge(cells[0] as X6Edge)
  })
  graphStore.setupStencil(stencilContainerId)
})

const detailStepShown = ref(false)
const detailStepInfo = ref<{ node: X6Node; step: X6Step }>()
eventEmitter.on('node:open-step-detail-modal', ({ node }: { node: X6Node }) => {
  const step = pipelineStore.findStepByUUID(node.data.step.uuid)
  if (!step) return
  detailStepInfo.value = { node, step }
  detailStepShown.value = !detailStepShown.value
})
eventEmitter.on('edge:update-dependency-adapter-info', (payload: any) => {
  const step = pipelineStore.findStepByUUID(payload.step.uuid)
  if (!step) return
  const dep = payload.dependency as BPipelineStepDependency
  const dependency = step.dependencies.find(d => d.prev.uuid === dep.prev.uuid && d.outkey.uuid === dep.outkey.uuid && d.inkey.uuid === dep.inkey.uuid)
  if (dependency) {
    dependency.adapter_type = dep.adapter_type
    dependency.adapter_code = dep.adapter_code
  } else {
    step.dependencies.push(dep)
  }
})

// watch(() => props.stencil, v => !isEmpty(v) && store.setupStencil(stencilContainerId, v))
watch(detailStepShown, () => {
  if (detailStepShown.value === false) {
    const { node, step } = detailStepInfo.value!
    node.data.step = step
    node.data.name = step.name
    graphStore.redraw()
  }
})

const errors = ref<{ node: string; port: string }[]>([])

const onSubmitDetail = (data: Partial<X6Step>) => {
  detailStepShown.value = false
  console.log(data)
  const { step, node } = detailStepInfo.value!
  node.data.step = step
}
</script>

<template>
  <div class="flex w-full h-full relative">
    <!-- <div :id="stencilContainerId" class="stencilcontainer" :style="{ width: stencil ? '240px' : '0px' }"></div> -->
    <div :id="stencilContainerId" class="stencilcontainer" :style="{ width: stencil ? '200px' : '0px' }"></div>
    <div :id="graphContainerId" class="w-full! h-full!"></div>
    <div v-show="errors.length > 0" class="errorInfo shadow-md"
      :style="{ width: stencil ? 'calc(100% - 240px)' : '100%' }">
      <n-scrollbar class="h-full">
        <div v-for="(error, index) in errors" :key="index" class="mb-5px">
          节点
          <n-tag type="error">{{ error.node }}</n-tag>
          的端口
          <n-tag type="error">{{ error.port }}</n-tag>
          无输入
        </div>
      </n-scrollbar>
    </div>
    <TeleportContainer />
    <EdgeContextMenu />
    <NodeContextMenu />
    <n-modal v-if="detailStepInfo" class="w-1000px" v-model:show="detailStepShown">
      <!-- <StepSetting v-if="detailStepInfo" :upload-list="{}" v-model:step="detailStepInfo.step" :images="images"
        :is-manual-mode="false" :show-step-status="false" :hide-dep-setting="true"
        :show-resources-setting="SETTINGS[scene]?.showResourcesSetting" /> -->
      <NodeDetailCard :step="detailStepInfo.step" :options="{ showSchedulerTab: true }" @submit="onSubmitDetail" />
    </n-modal>
  </div>
</template>

<style scoped>
.stencilcontainer {
  height: 100%;
  position: relative;
  border-right: 1px solid #dfe3e8;
}

.errorInfo {
  height: 200px;
  padding: 5px;
  position: absolute;
  left: 240px;
  bottom: 0;
  background-color: white;
  border: 1px solid #dfe3e8;
}
</style>
