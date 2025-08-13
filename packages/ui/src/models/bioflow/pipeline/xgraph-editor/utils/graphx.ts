import { DagreLayout } from '@antv/layout'
import { Graph as GraphLib } from '@antv/graphlib'

import { theme } from '../x6graph/utils'

/** START 节点的 ID */
export const START_NODE_ID = 'START'

export const layout = async (payload: { nodes: XNodeMetadata[]; edges: XEdgeMetadata[] }) => {
  const START: XNodeMetadata = {
    id: START_NODE_ID,
    shape: 'start-node',
    data: { name: '开始', isStartNode: true, children: [] },
    ports: [],
    zIndex: 10,
  }
  const nodes: XNodeMetadata[] = payload.nodes.map(md => ({
    id: md.id,
    shape: md.shape,
    data: md.data,
    ports: md.ports,
    zIndex: 5,
  }))
  nodes.unshift(START)

  const edges: XEdgeMetadata[] = payload.edges.map(({ data }) => {
    if (data.isFromStartNode) {
      const outPort = START.ports.find(p => p.id === data.sourceOutput.name)
      if (!outPort) {
        START.ports.push({
          id: data.sourceOutput.name,
          group: 'output',
          attrs: { text: { text: data.sourceOutput.name } },
          position: {},
          data: {},
        })
      }
    }

    return {
      source: { cell: data.sourceNodeId, port: data.sourceOutput.name },
      target: { cell: data.targetNodeId, port: data.targetParam.name },
      attrs: { line: { stroke: data.disabled ? theme.edge.disabled : theme.edge.default } },
      zIndex: -1,
      data,
    }
  })

  const graphlib = new GraphLib({
    nodes: nodes.map((n, i) => ({ id: n.id, data: { index: i, ...n.data } })),
    edges: edges.map((e, i) => ({ id: i.toString(), data: {}, source: e.source!.cell, target: e.target!.cell })),
  })

  const layout = new DagreLayout({ rankdir: 'LR', nodesep: 80, ranksep: 220 } as any)
  const position = await layout.execute(graphlib as any)
  position.nodes.forEach(n => (nodes[n.data.index].position = { x: n.data.x, y: n.data.y }))

  return { nodes, edges }
}

export const parseEdge = (graph: XGraph, edge: XEdge) => {
  const edgeData = edge.getData() as XEdgeData
  const sourceNode = graph.getCellById(edgeData.sourceNodeId) as XNode
  const targetNode = graph.getCellById(edgeData.targetNodeId) as XNode
  const sourceNodeData = sourceNode.data as XNodeData
  const targetNodeData = targetNode.data as XNodeData
  const sourceStep = sourceNodeData.step
  const targetStep = targetNodeData.step!
  const sourcePortId = edge.getSourcePortId()!
  const targetPortId = edge.getTargetPortId()!
  const targetParam = targetStep.module.params.find(d => d.name === targetPortId)!
  const sourceOutput = sourceStep?.module.outputs.find(d => d.name === sourcePortId)
  return {
    edgeData,
    sourceNode,
    targetNode,
    sourceNodeData,
    targetNodeData,
    sourceStep,
    targetStep,
    sourcePortId,
    targetPortId,
    targetParam,
    sourceOutput,
  }
}
