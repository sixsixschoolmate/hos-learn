import { theme } from './theme'

export const unwrapX6Edge = (graph: X6Graph, edge: X6Edge) => {
  const { source, target } = edge as X6EdgeMeta
  const sourceNodeId = source!.cell
  const targetNodeId = target!.cell
  const edgeData = edge.getData() as X6EdgeData
  // const sourceNode = graph.getCellById(edgeData.sourceNodeId) as X6Node
  // const targetNode = graph.getCellById(edgeData.targetNodeId) as X6Node
  const sourceNode = graph.getCellById(sourceNodeId) as X6Node
  const targetNode = graph.getCellById(targetNodeId) as X6Node
  const sourceNodeData = sourceNode.data as X6NodeData
  const targetNodeData = targetNode.data as X6NodeData
  const sourceStep = sourceNodeData.step
  const targetStep = targetNodeData.step!
  const sourcePortId = edge.getSourcePortId()!
  const targetPortId = edge.getTargetPortId()!
  const targetParam = targetStep.module.params.find(d => d.name === targetPortId)!
  const sourceOutput = sourceStep?.module?.outputs.find(d => d.name === sourcePortId)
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
