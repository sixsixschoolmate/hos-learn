import { Stencil } from '@antv/x6-plugin-stencil'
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

export const setupGraphStencil = (graph: X6Graph, stencilData: StencilGroupData, containerId: string) => {
  const stencil = new Stencil({
    title: '流程图',
    target: graph,
    stencilGraphWidth: 200, // 不生效
    stencilGraphHeight: 0,
    collapsable: true,
    groups: Object.keys(stencilData).map(tag => ({ title: tag, name: tag })),
    layoutOptions: { columns: 1, columnWidth: 150, rowHeight: 40 },
    placeholder: '搜索节点',
    search: (cell, keyword) => cell.id.toLowerCase().includes(keyword.toLowerCase()),
    getDragNode: stencilNode => {
      const nodeMeta = stencilNode.toJSON().data as X6NodeMeta
      const nodeId = getUniqNodeId(graph, nodeMeta.id) // 不生效
      nodeMeta.id = nodeId
      nodeMeta.ports = getPortsForModule(nodeMeta.data.module!)
      const node = graph.createNode(nodeMeta)
      node.data.name = nodeId
      const { width, height } = reCalcPortRegionSize(node)
      node.setSize(width, height)
      return node
    },
  })

  document.getElementById(containerId)!.appendChild(stencil.container)
  Object.entries(stencilData).forEach(([key, items]) => {
    const snodes = items.map(item => ({
      id: item.id,
      shape: 'rect',
      width: 130,
      height: 35,
      label: item.data.name,
      data: item,
    }))
    stencil.load(snodes, key)
  })
}
