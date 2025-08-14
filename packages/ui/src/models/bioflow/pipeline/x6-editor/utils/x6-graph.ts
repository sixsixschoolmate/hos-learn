import { eventEmitter } from '@bios/utils/event'
import { theme } from './theme'
import { setEdgeColor, unwrapX6Edge } from './x6-edge'
import type { NodeEmitterPayload, EdgeEmitterPayload } from '../x6-cell-context-menu/types'

const updateEdges = (
  graph: X6Graph,
  callback: (_1: { edge: X6Edge; data: X6EdgeData }) => void,
  filter?: (_1: { edge: X6Edge; data: X6EdgeData }) => boolean
) => {
  const edges = filter ? graph.getEdges().filter(edge => filter({ edge, data: edge.data })) : graph.getEdges()
  edges.forEach(edge => callback({ edge, data: edge.data }))
}

const EDGE = {
  /** 激活特定的一条边 */
  activate: {
    do: (graph: X6Graph, target: X6Edge) => {
      if ((target.data as X6EdgeData).disabled) return // 被禁用的边不可点击
      const color = (e: X6Edge) => (e.id === target.id ? theme.edge.clicked.active : theme.edge.clicked.weak)
      updateEdges(
        graph,
        ({ edge }) => setEdgeColor(edge, color(edge)),
        ({ data }) => !data.disabled
      )
    },
    undo: (graph: X6Graph) => {
      updateEdges(
        graph,
        ({ edge }) => setEdgeColor(edge),
        ({ data }) => !data.disabled
      )
    },
  },
  openContextMenu: {
    do: (graph: X6Graph, edge: X6Edge, payload: { event: any; scene: string }) => {
      payload.event.preventDefault()
      const data = { graph, edge, ...payload } as EdgeEmitterPayload
      eventEmitter.emit('xedge:open-context-menu', data)
    },
    undo: () => eventEmitter.emit('xedge:close-context-menu'),
  },
}

const NODE = {
  openContextMenu: {
    do: (graph: X6Graph, node: X6Node, payload: { event: any; scene: string }) => {
      if ((node.data as X6NodeData).step?._is_start) return
      payload.event.preventDefault()
      const data = { graph, node, ...payload } as NodeEmitterPayload
      eventEmitter.emit('xnode:open-context-menu', data)
    },
    undo: () => eventEmitter.emit('xnode:close-context-menu'),
  },
}

/** 清理上游输出端口不存在的边 */
const cleanInvalidEdges = (graph: X6Graph) => {
  const invalidEdgeIds: string[] = []
  graph.getEdges().forEach(edge => {
    const { sourceNode, sourcePortId } = unwrapX6Edge(graph, edge)
    if (sourceNode.getPort(sourcePortId) === undefined) {
      invalidEdgeIds.push(edge.id)
    }
  })
  invalidEdgeIds.forEach(i => graph.removeEdge(i))
}

export default { updateEdges, cleanInvalidEdges, EDGE, NODE }
