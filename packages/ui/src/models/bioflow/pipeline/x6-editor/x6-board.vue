<script setup lang="ts">
import { useInstRef } from '@bios/utils/vue'
import type { EventEmitter } from '@bios/utils/event'

import { theme } from './utils/theme'
import { unwrapX6Edge, isSameEdge, setAdapterMark } from './utils/x6-edge'
import { cleanInvalidEdges, useEdgeUtil, useNodeUtil } from './utils/x6-graph'
import { createStartPortMeta, addChildToNode } from './utils/x6-node'
import { DetailStartCard, DetailStepCard } from './x6-node-detail-card'
import { NodeContextMenu, EdgeContextMenu } from './x6-cell-context-menu'

interface Props {
  guid: string
  /** 初始化画布的异步函数 */
  init: () => void
  /** 是否显示侧边拖拽库 */
  stencil?: boolean
  /** 数据持久化 */
  persist: (on?: string) => void
}

const props = defineProps<Props>()
const { guid } = props
const persist = debounce(props.persist, 300)
const eventEmitter = inject('x6EventEmitter') as EventEmitter
const GC = inject('x6ControlOptions') as X6ControlOption

const graphContainerId = `${guid}-GraphContainer` // 图形组件挂载点的ID
const stencilContainerId = `${guid}-StencilContainer` // 拖拽库组件挂载点的ID

const graphInstRef = shallowRef<X6Graph>()
const useX6PipelineStore = inject("useX6PipelineStore") as UseX6PipelineStoreFn
const useX6GraphStore = inject("useX6GraphStore") as UseX6GraphStoreFn
const pipelineStore = useX6PipelineStore()
const graphStore = useX6GraphStore()

const edgeUtil = useEdgeUtil()
const nodeUtil = useNodeUtil()

onMounted(async () => {
  const el = document.getElementById(graphContainerId) as HTMLElement
  const graph = graphStore.createGraph(el, GC)
  graphInstRef.value = graph
  props.init()

  graph.on('blank:click', () => {
    nodeUtil.openContextMenu.undo()
    edgeUtil.activate.undo(graph)
    edgeUtil.openContextMenu.undo()
  })

  // 移动画布时执行缓存
  graph.on('translate', () => persist('graph:translate'))

  // 移动节点时执行缓存
  graph.on('node:moved', () => persist('node:moved'))

  // 删除节点时删除步骤并执行缓存
  graph.on('node:removed', ({ node }) => {
    // 删除节点前会先删边!
    pipelineStore.removeStep(node.data.step.uuid)
    graphStore.nodeInstDict[node.id]?.remove()
    persist('node:removed')
  })

  // 新增节点时创建步骤并执行缓存
  graph.on('node:added', ({ node }) => {
    node.data.step = pipelineStore.createStep(node.data.name, node.data.module.uuid)
    persist('node:added')
  })

  // 打开节点右键菜单
  graph.on('node:contextmenu', ({ node, e }) => {
    if (GC.disableNodeContextMenu) return
    edgeUtil.openContextMenu.undo()
    nodeUtil.openContextMenu.do(graph, node, { event: e })
  })

  // 打开边的右键菜单
  graph.on('edge:contextmenu', ({ edge, e }) => {
    if (GC.disableEdgeContextMenu) return
    nodeUtil.openContextMenu.undo()
    edgeUtil.activate.do(graph, edge)
    edgeUtil.openContextMenu.do(graph, edge, { event: e })
  })

  // 单击边
  graph.on('edge:click', ({ edge }) => {
    if (GC.disableEdgeClick) return
    edgeUtil.activate.do(graph, edge)
  })

  // 新增边: 点击起始桩开始拖拽时触发 edge:added, 连接到终点桩后触发 edge:connected 
  graph.on('edge:connected', ({ isNew, edge }) => {
    if (!isNew) return
    // 检测是否是重复的边: 新建重复边时手动移除重复的边，此时不应该向父组件发出 edge:removed
    const numRepeated = graph.getEdges().filter(x => isSameEdge(x, edge)).length
    if (numRepeated > 1) {
      graphStore.updateEdgeData(edge, { stopRemovedPropagation: true })
      graph.removeEdge(edge)
      return
    }
    // 正常创建的边
    const {
      sourceNodeId, targetNodeId, sourceNode, targetNode,
      sourceNodeData, targetNodeData, sourceStep, targetStep,
      sourceOutput, targetParam } = unwrapX6Edge(graph, edge)

    const disabled = sourceNodeData.disabled || targetNodeData.disabled
    const dep: BPipelineStepDependency = {
      prev: sourceStep,
      outkey: sourceOutput,
      inkey: targetParam,
      adapter_type: 1,
      adapter_code: '',
    }

    const data: X6EdgeData = {
      sourceNodeId,
      targetNodeId,
      sourceOutput: sourceOutput,
      targetParam: targetParam,
      disabled,
      dependency: dep
    }
    graphStore.updateEdgeData(edge, data)

    addChildToNode(sourceNode, targetNode)
    if (disabled) graphStore.setEdgeDisabled(edge, true)

    // 更新数据仓中的步骤对象
    targetStep.dependencies.push(dep)
    const index = pipelineStore.findStepIndexByUUID(targetStep.uuid)!
    pipelineStore.steps.splice(index, 1, targetStep)
    persist('edge:connected')
  })

  // 删除边: 在直接删除边和删除节点时都会触发
  graph.on('edge:removed', ({ edge }) => {
    // 从输入端点拉箭头出去到空白处会触发这个事件
    if (edge.data === undefined) return
    // 拉重复边时会手动移除重复的边，从而触发这个事件，使用一个标志位阻止事件向父组件冒泡
    if ((edge.data as X6EdgeData).stopRemovedPropagation) return
    // 边的两端的节点都必须要存在，才是一个合法的边
    const { source, target } = edge as X6EdgeMeta
    if (!source!.cell || !target!.cell) return
    edgeUtil.activate.undo(graph)

    const unwrap = () => {
      // targetNode 不存在时，表明是删除节点时顺带删除的边
      if (!graph.getCellById(target!.cell) && graphStore.nodeInstDict[target!.cell]) {
        const targetNode = graphStore.nodeInstDict[target!.cell] as X6Node
        const targetData = targetNode.data as X6NodeData
        const targetStep = targetData.step!
        const sourceStep = (graphStore.nodeInstDict[source!.cell].data as X6NodeData).step!
        const sourcePortId = source!.port
        const targetPortId = target!.port
        return { sourceStep, targetStep, sourcePortId, targetPortId }
      } else {
        const { sourceStep, targetStep, sourcePortId, targetPortId } = unwrapX6Edge(graph, edge)
        return { sourceStep, targetStep, sourcePortId, targetPortId }
      }
    }

    const { sourceStep, sourcePortId, targetStep, targetPortId } = unwrap()

    const targetDepIndex = targetStep.dependencies.findIndex(dep => {
      return dep.prev.uuid === sourceStep.uuid
        && dep.outkey.name === sourcePortId
        && dep.inkey.name === targetPortId
    })
    targetStep.dependencies.splice(targetDepIndex, 1)
    const targetStepIndex = pipelineStore.findStepIndexByUUID(targetStep.uuid)!
    pipelineStore.steps.splice(targetStepIndex, 1, targetStep)

    persist('edge:removed')
  })

  graph.bindKey(['delete', 'backspace'], () => {
    if (GC.disableRemoveNode && GC.disableRemoveEdge) return

    // checked 通过退格键移除节点或者边
    const cells = graph.getSelectedCells()
    if (cells.length === 0) {
      console.warn('[0x06dce8ea] 非预期的退格键事件, 未选中任何节点或边')
    }
    else if (cells[0].isNode()) {
      if (!GC.disableRemoveNode) {
        graph.removeNode(cells[0].id)
      }
    }
    else {
      if (!GC.disableRemoveEdge) {
        graph.removeEdge(cells[0] as X6Edge)
      }
    }
  })

  if (!GC.disableStencil) {
    graphStore.setupStencil(stencilContainerId)
  }
})


const detailStepShown = ref(false)
const detailStepInfo = shallowRef<{ node: X6Node; step: X6Step }>()
const detailCardInst = useInstRef("detailCardInst", DetailStepCard)
eventEmitter.on('node:open-detail-card', ({ node }: { node: X6Node }) => {
  const step = pipelineStore.findStepByUUID(node.data.step.uuid)
  console.log('pipelineStore.steps.length', pipelineStore.steps.length)
  if (!step) throw new Error('Step not found')
  detailStepInfo.value = { node, step }
  detailStepShown.value = !detailStepShown.value
  if (!step._is_start) nextTick(() => detailCardInst.value?.reRender())
})
eventEmitter.on('edge:update-dependency-adapter-info', (payload: any) => {
  const step = pipelineStore.findStepByUUID(payload.step.uuid)
  if (!step) throw new Error('Step not found')
  let dep = payload.dependency as BPipelineStepDependency
  const dependency = step.dependencies.find(d => d.prev.uuid === dep.prev.uuid && d.outkey.uuid === dep.outkey.uuid && d.inkey.uuid === dep.inkey.uuid)
  if (dependency) {
    dependency.adapter_type = dep.adapter_type
    dependency.adapter_code = dep.adapter_code
    dep = dependency
  } else {
    step.dependencies.push(dep)
  }
  setAdapterMark(payload.edge, dep.adapter_code.length > 0)
  persist('edge:update-adapter')
})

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
  const { step, node } = detailStepInfo.value!
  Object.assign(step, data)
  node.data.step = step
  // 更新开始节点的输出端点桩
  if (step._is_start) {
    const outputs = step.module.outputs
    node.ports.items = node.ports.items.filter(d => d.group != 'output')
    if (outputs.length === 0) node.addPort({ id: 'OUT', group: "output", attrs: { circle: { r: 0 } } })
    else if (outputs.length === 1) node.addPort(createStartPortMeta(outputs[0].name))
    else node.addPorts(outputs.map(({ name }) => createStartPortMeta(name)))
    cleanInvalidEdges(graphInstRef.value!)
  }
  graphStore.redraw()
  persist('node:detail:submitted')
}

const styles = computed(() => ({
  errors: {
    width: !GC.disableStencil && props.stencil ? `calc(100% - ${theme.stencil.width}px)` : '100%'
  }
}))
</script>

<template>
  <div class="flex w-full h-full relative">
    <div v-if="!GC.disableStencil" v-show="stencil" :id="stencilContainerId" class="stencilcontainer"
      :style="{ width: `${theme.stencil.width}px` }"></div>
    <div :id="graphContainerId" class="w-full! h-full!"></div>
    <div v-show="errors.length > 0" class="errorInfo shadow-md" :style="styles.errors">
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
    <EdgeContextMenu />
    <NodeContextMenu />
    <n-modal v-if="detailStepInfo" class="w-1000px" v-model:show="detailStepShown">
      <DetailStartCard v-if="detailStepInfo.step._is_start" v-bind="detailStepInfo" @submit="onSubmitDetail"
        @close="detailStepShown = false" />
      <DetailStepCard v-else ref="detailCardInst" v-bind="detailStepInfo" @submit="onSubmitDetail"
        @close="detailStepShown = false" />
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
