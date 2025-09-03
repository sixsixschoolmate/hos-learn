<script setup lang="ts">
import type { EventEmitter } from '@bios/utils/event'
import type { NodeEmitterPayload } from '../utils/event'
import { useMenuList, IDelete, IDeleteTree } from './utils'

const eventEmitter = inject('x6EventEmitter') as EventEmitter

const dataRepo = {} as {
  graph: X6Graph
  node: X6Node
  nodeData: X6NodeData
  step: X6Step
}

const controlOptions = inject('x6ControlOptions') as X6ControlOption

const ND = (node: X6Node) => node.data as X6NodeData
const ED = (edge: X6Edge) => edge.data as X6EdgeData

const removeSubTree = (root: X6Node) => {
  const { graph } = dataRepo
  // 标记节点是否为 root 完全子树的内部节点
  const interMark: { [nodeId: string]: boolean } = {}
  // 所有可删除的节点
  const removableNodeInfo: { [nodeId: string]: { node: X6Node, data: X6NodeData } } = {}
  // 根节点肯定是子树内部节点
  interMark[root.id] = true
  // 广度优先遍历
  const searchRemovableNodes = (targets: X6Node[]) => {
    // 1.将所有目标节点标记为可删除
    targets.forEach(target => {
      if (!removableNodeInfo[target.id]) {
        removableNodeInfo[target.id] = { node: target, data: target.data }
      }
    })
    // 2.筛选出可以删除的子节点 & 测试节点是否为子树内部节点
    const removableChildNodes: X6Node[] = []
    targets.forEach(target => {
      const invalidKeys: string[] = []
      ND(target).children!.forEach(childId => {
        const childNode = graph.getCellById(childId) as X6Node | null
        if (childNode) {
          // 从非target出发到本子节点的边，即依赖
          const others = graph.getEdges().filter(edge => ED(edge).targetNodeId === childId && ED(edge).sourceNodeId !== target.id)
          // 目标节点独占的子节点可以直接删除; 非独占的子节点，其剩余上游节点全部被标记成子树内部节点的，也可以直接删除
          if (others.length === 0 || !others.find(edge => !interMark[ED(edge).sourceNodeId])) {
            interMark[childId] = true
            removableChildNodes.push(childNode)
          }
        } else {
          invalidKeys.push(childId)
        }
      })
      ND(target).children = ND(target).children?.filter(k => !invalidKeys.includes(k))
    })
    // 3.递归查找所有可删除的子节点列表
    if (removableChildNodes.length > 0) {
      searchRemovableNodes(removableChildNodes)
    }
  }
  searchRemovableNodes([root])

  // 执行删除
  const removedNodes: X6Node[] = []
  const removedEdgeIds: string[] = []
  const edges = graph.getEdges().map(edge => ({ edge, data: ED(edge) }))
  Object.values(removableNodeInfo).forEach(({ node: target }) => {
    removedNodes.push(target)
    edges.forEach(({ edge, data: ed }) => {
      // 记录所有进入目标节点和从目标节点出去的边
      if (ed.targetNodeId === target.id || ed.sourceNodeId === target.id) {
        if (!removedEdgeIds.includes(edge.id)) removedEdgeIds.push(edge.id)
      }
      // 修改待删除节点的上游节点的 data.children 数据
      if (ed.targetNodeId === target.id) {
        const sourceNode = graph.getCellById(ed.targetNodeId) as X6Node
        // 上游节点是子树内部节点时不需要，因为它也会被删除
        if (interMark[sourceNode.id]) return
        const source = sourceNode.data as X6NodeData
        if (source.children?.includes(target.id)) {
          source.children = source.children?.filter(id => id !== target.id)
        }
      }
    })
  })
  removedEdgeIds.forEach(id => graph.removeEdge(id))
  removedNodes.forEach(node => graph.removeNode(node))
}

const { menuList, rootInst, setMenuList, hideRootInst, showRootInst } = useMenuList([
  {
    label: '删除当前节点',
    icon: IDelete,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => {
      const { graph, node } = dataRepo
      graph.getEdges()
        .filter(edge => ED(edge).targetNodeId === node.id || ED(edge).sourceNodeId === node.id)
        .forEach(edge => graph.removeEdge(edge))
      graph.removeNode(node)
    }
  },
  {
    label: '尝试删除以当前节点为根的完全子树',
    icon: IDeleteTree,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => removeSubTree(dataRepo.node)
  },
])

eventEmitter.on('xnode:open-context-menu', (payload: NodeEmitterPayload) => {
  if (!rootInst.value) return
  const { event } = payload
  dataRepo.graph = payload.graph
  dataRepo.node = payload.node
  dataRepo.nodeData = payload.node.data
  dataRepo.step = payload.node.data.step
  if (!dataRepo.nodeData.step?._is_start) setMenuList()
  else setMenuList(d => !d.hideForStartNode)
  showRootInst(event)
})

eventEmitter.on('xnode:close-context-menu', () => {
  if (!rootInst.value) return
  hideRootInst()
})
</script>

<template>
  <div ref="rootInst" class="fixed bg-white w-280px py-1 text-14px"
    :style="{ border: '1px solid #dcdfe3', display: 'none', lineHeight: '30px' }">
    <div class="px-2 fx-l cursor-pointer hover:bg-[#2ca7f8]" v-for="(item, index) in menuList" :key="index"
      @click="item.handler">
      <component :is="item.icon" class="inline-block mr-2" />
      <n-text>{{ item.label }}</n-text>
    </div>
  </div>
</template>
