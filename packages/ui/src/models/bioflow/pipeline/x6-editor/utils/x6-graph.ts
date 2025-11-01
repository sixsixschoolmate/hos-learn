import { DagreLayout } from '@antv/layout'
import { Graph as GraphCls } from '@antv/x6'
import { Graph as GraphLib } from '@antv/graphlib'
import { Selection as X6PluginSelection } from '@antv/x6-plugin-selection'
import { Snapline as X6PluginSnapline } from '@antv/x6-plugin-snapline'
import { Keyboard as X6PluginKeyboard } from '@antv/x6-plugin-keyboard'
import { Clipboard as X6PluginClipboard } from '@antv/x6-plugin-clipboard'
import type { EventEmitter } from '@bios/utils/event'

import { theme } from './theme'
import { setEdgeLine, unwrapX6Edge } from './x6-edge'
import type { NodeEmitterPayload, EdgeEmitterPayload } from './event'

const updateEdges = (
  graph: X6Graph,
  callback: (_1: { edge: X6Edge; data: X6EdgeData }) => void,
  filter?: (_1: { edge: X6Edge; data: X6EdgeData }) => boolean
) => {
  const edges = filter ? graph.getEdges().filter(edge => filter({ edge, data: edge.data })) : graph.getEdges()
  edges.forEach(edge => callback({ edge, data: edge.data }))
}

/** 清理上游输出端口不存在的边 */
export const cleanInvalidEdges = (graph: X6Graph) => {
  const invalidEdgeIds: string[] = []
  graph.getEdges().forEach(edge => {
    const { sourceNode, sourcePortId } = unwrapX6Edge(graph, edge)
    if (sourceNode.getPort(sourcePortId) === undefined) {
      invalidEdgeIds.push(edge.id)
    }
  })
  invalidEdgeIds.forEach(i => graph.removeEdge(i))
}

export const layoutNodesAndEdges = async (payload: { nodes: X6NodeMeta[]; edges: X6EdgeMeta[] }) => {
  const nodes: X6NodeMeta[] = payload.nodes.map(md => ({ ...md, zIndex: 5 }))
  // 此处过滤掉没有 sourceOutput 的边（一般是开始节点的边）
  const edges: X6EdgeMeta[] = payload.edges
    .filter(({ data }) => !!data.sourceOutput)
    .map(({ data }) => ({
      source: { cell: data.sourceNodeId, port: data.sourceOutput.name },
      target: { cell: data.targetNodeId, port: data.targetParam.name },
      attrs: { line: data.disabled ? theme.edge.disabled : theme.edge.default },
      zIndex: -1,
      data,
    }))
  const graphlib = new GraphLib({
    nodes: nodes.map((n, i) => ({ id: n.id, data: { index: i, ...n.data } })),
    edges: edges.map((e, i) => ({ id: i.toString(), data: {}, source: e.source!.cell, target: e.target!.cell })),
  })
  const layout = new DagreLayout({ rankdir: 'LR', nodesep: 80, ranksep: 220 } as any)
  const position = await layout.execute(graphlib as any)
  position.nodes.forEach(n => (nodes[n.data.index].position = { x: n.data.x, y: n.data.y }))
  return { nodes, edges }
}

export const createX6Graph = (container: HTMLElement, controlOptions?: X6ControlOption) => {
  const graph: X6Graph = new GraphCls({
    container,
    grid: true,
    width: 500,
    height: 500,
    panning: true,
    mousewheel: {
      enabled: true,
      zoomAtMousePosition: true,
      modifiers: 'ctrl',
      minScale: 0.5,
      maxScale: 3,
    },
    connecting: {
      snap: true,
      allowBlank: false,
      allowLoop: false,
      highlight: true,
      connector: { name: 'smooth', args: { direction: 'H' } },
      validateConnection({ sourceMagnet, targetMagnet }) {
        if (controlOptions && controlOptions.disableAddEdge) return false
        if (!sourceMagnet || sourceMagnet.getAttribute('port-group') === 'input') return false
        if (!targetMagnet || targetMagnet.getAttribute('port-group') === 'output') return false
        return true
      },
      createEdge: () => graph.createEdge({ zIndex: -1 }),
    },
    highlighting: {
      magnetAdsorbed: { name: 'stroke', args: { attrs: { fill: '#5F95FF', stroke: '#5F95FF' } } },
    },
  })
  graph.use(new X6PluginSelection())
  graph.use(new X6PluginSnapline())
  graph.use(new X6PluginKeyboard())
  graph.use(new X6PluginClipboard())
  return graph
}

export const useEdgeUtil = () => {
  const eventEmitter = inject('x6EventEmitter') as EventEmitter
  return {
    /** 激活特定的一条边 */
    activate: {
      do: (graph: X6Graph, target: X6Edge) => {
        if ((target.data as X6EdgeData).disabled) return // 被禁用的边不可点击
        updateEdges(
          graph,
          ({ edge }) => setEdgeLine(edge, edge.id === target.id ? 'clicked_active' : 'clicked_weak'),
          ({ data }) => !data.disabled
        )
      },
      undo: (graph: X6Graph) => {
        updateEdges(
          graph,
          ({ edge }) => setEdgeLine(edge, 'default'),
          ({ data }) => !data.disabled
        )
      },
    },
    openContextMenu: {
      do: (graph: X6Graph, edge: X6Edge, payload: { event: any }) => {
        payload.event.preventDefault()
        const data = { graph, edge, ...payload } as EdgeEmitterPayload
        eventEmitter.emit('xedge:open-context-menu', data)
      },
      undo: () => eventEmitter.emit('xedge:close-context-menu'),
    },
  }
}

export const useNodeUtil = () => {
  const eventEmitter = inject('x6EventEmitter') as EventEmitter
  return {
    openContextMenu: {
      do: (graph: X6Graph, node: X6Node, payload: { event: any }) => {
        if ((node.data as X6NodeData).step?._is_start) return
        payload.event.preventDefault()
        const data = { graph, node, ...payload } as NodeEmitterPayload
        eventEmitter.emit('xnode:open-context-menu', data)
      },
      undo: () => eventEmitter.emit('xnode:close-context-menu'),
    },
  }
}
