<script lang="ts">
const isEquivalentEdge = (x: any, y: any) => x.source.cell === y.source.cell && x.source.port === y.source.port && x.target.cell === y.target.cell && x.target.port === y.target.port
</script>

<script setup lang="ts">
import { getTeleport } from '@antv/x6-vue-shape'
import { eventEmitter } from '@bios/utils/event'
import { NodeContextMenu, EdgeContextMenu } from './context-menu'
import { registerCustomNodes } from './custom-nodes'
import { uuidv4 } from '@bios/utils/exjs'
import { graphUtils } from './utils'
// import { SETTINGS } from './context-menu'
// import StepSetting from './step-settings.vue'
import { NodeDetailCard } from './node-details'

registerCustomNodes()

interface Props {
  scene: 'default' | 'running'
  nodes: XNodeMetadata[]
  edges: XEdgeMetadata[]
  stencil?: XStencilGroupData
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'blank:click'): void
  (e: 'node:click', node: XNode): void
  (e: 'node:added', node: XNode): void
  (e: 'node:removed', node: XNode): void
  (e: 'node:contextmenu', node: XNode): void
  (e: 'edge:click', edge: XEdge): void
  (e: 'edge:connected', edge: XEdge): void
  (e: 'edge:removed', edge: XEdge): void
  (e: 'edge:contextmenu', edge: XEdge): void
}>()
const { scene } = props

const TeleportContainer = getTeleport()

const graphContainerId = uuidv4() // 图形组件挂载点的ID
const stencilContainerId = uuidv4() // 拖拽库组件挂载点的ID

const graphInstRef = shallowRef<XGraph>()
const store = inject('x6GraphStore') as X6GraphStore

onMounted(async () => {
  const el = document.getElementById(graphContainerId) as HTMLElement
  const graph = store.createGraph(el)
  graphInstRef.value = graph
  store.setupGraph(props)

  graph.on('blank:click', () => {
    // checked 点击画板空白区域时关闭所有右键菜单
    graphUtils.NODE.openContextMenu.undo()
    graphUtils.EDGE.activate.undo(graph)
    graphUtils.EDGE.openContextMenu.undo()
    emit('blank:click')
  })
  graph.on('node:click', ({ node }) => emit('node:click', node))
  graph.on('node:removed', ({ node }) => emit('node:removed', node))
  graph.on('node:added', ({ node }) => {
    // 画板新增节点完成后执行，由父组件新建步骤对象并添加到流程对象的步骤列表中
    emit('node:added', node)
  })
  graph.on('node:contextmenu', ({ node, e }) => {
    graphUtils.NODE.openContextMenu.do(graph, node, { event: e, scene })
    emit('node:contextmenu', node)
  })
  graph.on('edge:contextmenu', ({ edge, e }) => {
    graphUtils.EDGE.openContextMenu.do(graph, edge, { event: e, scene })
    emit('edge:contextmenu', edge)
  })
  graph.on('edge:click', ({ edge }) => {
    graphUtils.EDGE.activate.do(graph, edge)
    emit('edge:click', edge)
  })
  graph.on('edge:connected', ({ isNew, edge }) => {
    if (!isNew) return
    // 检测是否是重复的边: 新建重复边时手动移除重复的边，此时不应该向父组件发出 edge:removed
    const numRepeated = graph.getEdges().filter(x => isEquivalentEdge(x, edge)).length
    if (numRepeated > 1) {
      store.updateEdgeData(edge, { stopRemovedPropagation: true })
      graph.removeEdge(edge)
      return
    }
    // 正常创建的边
    const { source, target } = edge as XEdgeMetadata
    const sourceNode = graph.getCellById(source!.cell)! as XNode
    const targetNode = graph.getCellById(target!.cell)! as XNode
    const sourceNodeData = sourceNode.data as XNodeData
    const targetNodeData = targetNode.data as XNodeData

    const data: XEdgeData = {
      sourceNodeId: sourceNode.id,
      targetNodeId: targetNode.id,
      isFromStartNode: sourceNodeData.isStartNode,
      sourceOutput: sourceNodeData.module?.outputs.find(x => x.name === source!.port)!,
      targetParam: targetNodeData.module?.params.find(x => x.name === target!.port)!,
      disabled: sourceNodeData.disabled || targetNodeData.disabled,
    }
    store.updateEdgeData(edge, data)
    if (!data.isFromStartNode) {
      if (!sourceNodeData.children.includes(targetNode.id)) {
        sourceNode.data.children.push(targetNode.id)
      }
      if (data.disabled) {
        store.setEdgeDisabled(edge, true)
      }
    }
    emit('edge:connected', edge)
  })
  graph.on('edge:removed', ({ edge }) => {
    // checked 边被删除 (graph.removeEdge 被调用) 后执行
    // 从输入端点拉箭头出去到空白处会触发这个事件
    if (edge.data === undefined) return
    // 拉重复边时会手动移除重复的边，从而触发这个事件，使用一个标志位阻止事件向父组件冒泡
    if ((edge.data as XEdgeData).stopRemovedPropagation) return
    // 边的两端的节点都必须要存在，才是一个合法的边
    const { source, target } = edge as XEdgeMetadata
    if (!source!.cell || !target!.cell) return
    // propagate to parent
    emit('edge:removed', edge)
  })
  graph.bindKey('backspace', () => {
    // checked 通过退格键移除节点或者边
    const cells = graph.getSelectedCells()
    if (cells.length === 0) console.warn('[0x06dce8ea] 退格键事件非预期出发, 未选中任何节点或边')
    else if (cells[0].isNode()) graph.removeNode(cells[0].id)
    else graph.removeEdge(cells[0] as XEdge)
  })
  store.setupStencil(stencilContainerId, props.stencil ?? {})
})

const detailStepShown = ref(false)
const detailStepInfo = ref<{ node: XNode; step: BPipelineStep }>()
eventEmitter.on('node:open-step-detail-modal', ({ node }: { node: XNode }) => {
  const step = store.pipe.pipeline.steps.find(o => o.id === node.data.step.id)
  if (!step) return
  detailStepInfo.value = { node, step }
  detailStepShown.value = !detailStepShown.value
})

watch([() => props.nodes, () => props.edges], () => graphInstRef.value && store.setupGraph(props))
watch(() => props.stencil, v => !isEmpty(v) && store.setupStencil(stencilContainerId, v))
watch(detailStepShown, () => {
  if (detailStepShown.value === false) {
    const { node, step } = detailStepInfo.value!
    store.updateNodeData(node, { name: step.name })
    node.data.name = step.name
  }
})

const errors = ref<{ node: string; port: string }[]>([])

const onSubmitDetail = () => {
  detailStepShown.value = false
  const { step, node } = detailStepInfo.value!
  node.data.step = step
  console.log(node.data)
  // node.setData({ ...data, name: step.name })
  // data.name = step.name
  // console.log(step === data.step)
  store.redraw()
}
</script>

<template>
  <div class="flex w-full h-full relative">
    <div :id="stencilContainerId" class="stencil" :style="{ width: stencil ? '240px' : '0px' }"></div>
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
      <NodeDetailCard :step="detailStepInfo.step" :options="{ showResourcesSetting: true }" @submit="onSubmitDetail" />
    </n-modal>
  </div>
</template>

<style scoped>
.stencil {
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
