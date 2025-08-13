import { theme } from './theme'

export const deconstructEdge = (graph: XGraph, edge: XEdge) => {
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

/** 同时修改边和标签的颜色 */
export const setEdgeColor = (edge: XEdge, fill?: string) => {
  const color = fill ?? theme.edge.default
  edge.setAttrs({ line: { stroke: color } })
}
