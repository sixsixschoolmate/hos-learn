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

/** 设置边的线条样式 */
export const setEdgeLine = (edge: X6Edge, mode: keyof typeof theme.edge) => {
  const line = get(theme.edge, mode)
  edge.setAttrs({ line })
}

export const isSameEdge = (x: any, y: any) => {
  return x.source.cell === y.source.cell && x.source.port === y.source.port && x.target.cell === y.target.cell && x.target.port === y.target.port
}

/** 如果边的 adapter_code 不为空，则在箭头上添加标记 */
export const setAdapterMark = (edge: X6Edge, enabled: boolean) => {
  const circle = {
    position: {
      distance: -20,
      options: {
        absoluteDistance: true, // 启用绝对像素距离
      },
    },
    markup: [
      {
        tagName: 'circle',
        selector: 'dot',
        attrs: {
          r: 3, // 半径
          fill: '#e6ed1bff', // 颜色
          stroke: '#b5b5b5ff',
          'stroke-width': 1,
          cx: 0,
          cy: 0,
        },
      },
    ],
  }
  edge.setLabels(enabled ? [circle] : [])
}
