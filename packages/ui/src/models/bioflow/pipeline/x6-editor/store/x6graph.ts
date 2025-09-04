import { defineStore } from 'pinia'
import type { EventEmitter } from '@bios/utils/event'
import { setEdgeLine } from '../utils/x6-edge'
import { createX6Graph } from '../utils/x6-graph'
import { setupGraphStencil, type StencilGroupData } from '../utils/x6-stencil'

const createStore = (id: string) =>
  defineStore(id, () => {
    const graphInstRef = shallowRef<X6Graph>()
    const nodeInstDict: Record<string, X6Node> = {}
    const edgeInstDict: Record<string, X6Edge> = {}
    const initedData = shallowRef<{
      stencilData?: StencilGroupData
      getEventEmitter: () => EventEmitter
    }>()

    const init = (payload: { stencilData?: StencilGroupData; getEventEmitter: () => EventEmitter }) => {
      initedData.value = { ...payload }
    }

    const createGraph = (container: HTMLElement, controlOptions?: X6ControlOption) => {
      const graph = createX6Graph(container, controlOptions)
      graphInstRef.value = graph
      return graph
    }

    const setupStencil = (containerId: string) => {
      if (initedData.value) {
        setupGraphStencil({
          graph: graphInstRef.value!,
          stencilData: initedData.value.stencilData!,
          containerId,
          getEventEmitter: initedData.value.getEventEmitter,
        })
      } else {
        throw new Error(`${id}: 请先调用 init 方法初始化 stencilData`)
      }
    }

    const updateNodeData = (node: X6Node, data: Partial<X6NodeData>) => {
      const cachedNode = nodeInstDict[node.id]
      if (cachedNode) {
        Object.assign(cachedNode.data, data)
      } else {
        node.data = data
        nodeInstDict[node.id] = node
      }
    }

    const updateEdgeData = (edge: X6Edge, data: Partial<X6EdgeData>) => {
      const cachedEdge = edgeInstDict[edge.id]
      if (cachedEdge) {
        Object.assign(cachedEdge.data, data)
      } else {
        edge.data = data
        edgeInstDict[edge.id] = edge
      }
    }

    const setEdgeDisabled = (edge: X6Edge, disabled: boolean) => {
      updateEdgeData(edge, { disabled })
      setEdgeLine(edge, disabled ? 'disabled' : 'default')
    }

    const setNodeDisabled = (node: X6Node, disabled: boolean) => {
      const graph = graphInstRef.value!
      const nd = node.data as X6NodeData

      if (disabled) {
        if (nd.disabled) return
        updateNodeData(node, { disabled: true })
        // 禁用节点时，同时禁用相关的边
        graph
          .getEdges()
          .filter(edge => {
            const { source, target } = edge as any
            return source.cell === node.id || target.cell === node.id
          })
          .forEach(edge => setEdgeDisabled(edge, true))
      } else {
        if (!nd.disabled) return
        updateNodeData(node, { disabled: false })
        graph
          .getEdges()
          .filter(edge => {
            const { source, target } = edge as any
            const srcNode = graph.getCellById(source.cell)
            const dstNode = graph.getCellById(target.cell)
            const srcNodeData = srcNode.data as X6NodeData
            const dstNodeData = dstNode.data as X6NodeData
            // 以当前节点为起点且终点未被禁用的边 + 以当前节点为终点且起点未被禁用的边
            return (srcNode.id === node.id && !dstNodeData.disabled) || (dstNode.id === node.id && !srcNodeData.disabled)
          })
          .forEach(edge => setEdgeDisabled(edge, false))
      }
    }

    const redraw = () => {
      const graph = graphInstRef.value!
      graph.resetCells(graph.getCells())
    }

    return {
      graphInstRef: graphInstRef as Ref<X6Graph>,
      /** `{ [nodeId: string]: X6Node }` */
      nodeInstDict,
      init,
      redraw,
      createGraph,
      setupStencil,
      updateNodeData,
      updateEdgeData,
      setEdgeDisabled,
      setNodeDisabled,
    }
  })

export default createStore

declare global {
  type UseX6GraphStoreFn = ReturnType<typeof createStore>
}
