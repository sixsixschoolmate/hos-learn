import { theme } from './theme'

type EdgeST = { source: { cell: string; port: string }; target: { cell: string; port: string } }

export const unwrapX6Edge = (graph: X6Graph, edge: X6Edge) => {
  const {
    source: { cell: sourceNodeId, port: sourcePortId },
    target: { cell: targetNodeId, port: targetPortId },
  } = edge as EdgeST
  const edgeData = edge.getData() as X6EdgeData
  const sourceNode = graph.getCellById(sourceNodeId) as X6Node
  const targetNode = graph.getCellById(targetNodeId) as X6Node
  const sourceNodeData = sourceNode.data as X6NodeData
  const targetNodeData = targetNode.data as X6NodeData
  const sourceStep = sourceNodeData.step!
  const targetStep = targetNodeData.step!
  const targetParam = targetStep.module.params.find(d => d.name === targetPortId)!
  const sourceOutput = sourceStep.module.outputs.find(d => d.name === sourcePortId)!
  return {
    edgeData,
    sourceNodeId,
    targetNodeId,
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

/** 同时修改边和标签的颜色 */
export const setEdgeColor = (edge: X6Edge, fill?: string) => {
  const color = fill ?? theme.edge.default
  edge.setAttrs({ line: { stroke: color } })
}

export const isSameEdge = (x: any, y: any) => {
  return x.source.cell === y.source.cell && x.source.port === y.source.port && x.target.cell === y.target.cell && x.target.port === y.target.port
}
