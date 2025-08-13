import { eventEmitter } from '@bios/utils/event'
import type { NodeEmitterPayload, EdgeEmitterPayload } from '../context-menu/types'
import { theme } from './theme'
import edgeUtils from './edge'

const updateEdges = (
  graph: XGraph,
  callback: (_1: { edge: XEdge; data: XEdgeData }) => void,
  filter?: (_1: { edge: XEdge; data: XEdgeData }) => boolean
) => {
  const edges = filter ? graph.getEdges().filter(edge => filter({ edge, data: edge.data })) : graph.getEdges()
  edges.forEach(edge => callback({ edge, data: edge.data }))
}

// @unused
// export const clearDisabled = (graph: XGraph) => {
//   graph.getNodes().forEach(node => node.setData2({ disabled: false } as XNodeData))
//   graph.getEdges().forEach(edge => edgeUtils.setDisabled2(edge, false))
// }

const EDGE = {
  /** 激活特定的一条边 */
  activate: {
    do: (graph: XGraph, target: XEdge) => {
      if ((target.data as XEdgeData).disabled) return // 被禁用的边不可点击
      const color = (e: XEdge) => (e.id === target.id ? theme.edge.clicked.active : theme.edge.clicked.weak)
      updateEdges(
        graph,
        ({ edge }) => edgeUtils.setColor(edge, color(edge)),
        ({ data }) => !data.disabled
      )
    },
    undo: (graph: XGraph) => {
      updateEdges(
        graph,
        ({ edge }) => edgeUtils.setColor(edge),
        ({ data }) => !data.disabled
      )
    },
  },
  openContextMenu: {
    do: (graph: XGraph, edge: XEdge, payload: { event: any; scene: string }) => {
      payload.event.preventDefault()
      NODE.openContextMenu.undo()
      const data = { graph, edge, ...payload } as EdgeEmitterPayload
      eventEmitter.emit('xedge:open-context-menu', data)
    },
    undo: () => eventEmitter.emit('xedge:close-context-menu'),
  },
}

const NODE = {
  openContextMenu: {
    do: (graph: XGraph, node: XNode, payload: { event: any; scene: string }) => {
      if ((node.data as XNodeData).isStartNode) return
      payload.event.preventDefault()
      EDGE.openContextMenu.undo()
      const data = { graph, node, ...payload } as NodeEmitterPayload
      eventEmitter.emit('xnode:open-context-menu', data)
    },
    undo: () => eventEmitter.emit('xnode:close-context-menu'),
  },
}

export default { updateEdges, EDGE, NODE }
