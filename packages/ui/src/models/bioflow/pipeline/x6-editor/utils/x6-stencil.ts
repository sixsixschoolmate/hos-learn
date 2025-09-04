import type { EventEmitter } from '@bios/utils/event'
import { Stencil } from '@antv/x6-plugin-stencil'
import { theme } from './theme'
import { getUniqNodeId, getPortsForModule, reCalcPortRegionSize } from './x6-node'

export type StencilGroupData = { [groupName: string]: X6NodeMeta[] }

export const getStencilData = (modules: BModule[]) => {
  const ALL_NAME = '所有'
  const data: StencilGroupData = { [ALL_NAME]: [] }
  modules.forEach(module => {
    const xnode: X6NodeMeta = {
      id: module.name,
      shape: 'module-node',
      ports: [],
      data: {
        name: module.name,
        module,
        children: [],
        // 拖拽库中的节点用不到step属性
        step: {} as X6Step,
      },
    }
    if (module.tags.length === 0) {
      data[ALL_NAME].push(xnode)
    }
    // 每个标签创建一个分组
    module.tags.forEach(tag => {
      if (data[tag.label] === undefined) {
        data[tag.label] = []
      }
      data[tag.label].push(xnode)
    })
  })
  return data
}

const wrapText = (text: string, lineLen: number) => {
  const lines = []
  for (let i = 0; i < text.length; i += lineLen) {
    lines.push(text.slice(i, i + lineLen))
  }
  return lines.join('\n')
}

export const setupGraphStencil = (payload: {
  graph: X6Graph
  stencilData: StencilGroupData
  containerId: string
  getEventEmitter: () => EventEmitter
}) => {
  const conf = theme.stencil
  const { graph, stencilData, containerId, getEventEmitter } = payload
  const stencil = new Stencil({
    title: '流程图',
    target: graph,
    // stencilGraphWidth: 300, // 不生效
    // stencilGraphHeight: 0,
    collapsable: true,
    groups: Object.keys(stencilData).map(tag => ({ title: tag, name: tag })),
    layoutOptions: { columns: 1, columnWidth: conf.column.width, rowHeight: conf.row.height },
    placeholder: '搜索节点',
    search: (cell, keyword) => cell.id.toLowerCase().includes(keyword.toLowerCase()),
    // 开始拖拽时触发：返回一个节点，作为拖拽过程中显示的代理节点
    getDragNode: stencilNode => {
      const nodeMeta = stencilNode.toJSON().data as X6NodeMeta
      // 节点的ID是全图唯一的，它同时也是步骤的唯一名称
      const nodeId = getUniqNodeId(graph, nodeMeta.id)
      nodeMeta.ports = getPortsForModule(nodeMeta.data.module!)
      const node = graph.createNode(nodeMeta)
      node.data.name = nodeId
      node.data.$$getEventEmitter = getEventEmitter
      const { width, height } = reCalcPortRegionSize(node)
      node.setSize(width, height)
      return node
    },
    // 拖拽结束时触发：返回一个节点，作为最终放置到画布上的节点
    getDropNode: draggingNode => {
      const nodeMeta = draggingNode.toJSON() as X6NodeMeta
      nodeMeta.id = nodeMeta.data.name
      const node = graph.createNode(nodeMeta)
      node.data.$$getEventEmitter = getEventEmitter
      return node
    },
  })

  document.getElementById(containerId)!.appendChild(stencil.container)
  Object.entries(stencilData).forEach(([key, items]) => {
    const snodes = items.map(item => ({
      id: item.id,
      shape: 'rect',
      width: conf.rect.width,
      height: conf.rect.height,
      attrs: {
        body: {
          stroke: 'gray',
          strokeWidth: 1,
          rx: 4,
        },
        label: {
          text: wrapText(item.data.name, conf.text.truncatedLength),
          fontSize: conf.text.fontSize,
        },
      },
      data: item,
    }))
    stencil.load(snodes, key)
  })
}
