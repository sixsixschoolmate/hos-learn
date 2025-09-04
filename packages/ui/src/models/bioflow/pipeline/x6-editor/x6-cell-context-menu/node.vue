<script setup lang="ts">
import type { EventEmitter } from '@bios/utils/event'
import type { NodeEmitterPayload } from '../utils/event'
import { GraphManager, $ } from '../utils/graph-manager'
import { useMenuList, IDelete, IDeleteTree } from './utils'

const dataRepo = {} as {
  graph: X6Graph
  node: X6Node
  graphManager: GraphManager
}

const controlOptions = inject('x6ControlOptions') as X6ControlOption
const eventEmitter = inject('x6EventEmitter') as EventEmitter

const { menuList, rootInst, setMenuList, hideRootInst, showRootInst } = useMenuList([
  {
    label: '仅删除当前节点',
    icon: IDelete,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => dataRepo.graphManager.removeTargetNode(dataRepo.node)
  },
  {
    label: '同时删除以当前节点为根的完全子树',
    icon: IDeleteTree,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => dataRepo.graphManager.removeNodeInnerTree(dataRepo.node)
  },
  {
    label: '同时删除下游所有节点',
    icon: IDeleteTree,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => dataRepo.graphManager.removeNodeOuterTree(dataRepo.node)
  },
  {
    label: '同时删除下游所有同类型节点',
    icon: IDeleteTree,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => dataRepo.graphManager.removeNodeSoftOuterTree(dataRepo.node)
  },
])

eventEmitter.on('xnode:open-context-menu', (payload: NodeEmitterPayload) => {
  if (!rootInst.value) return
  const { event, graph, node } = payload
  Object.assign(dataRepo, { graph, node, graphManager: new GraphManager(graph) })
  if (!$(node).step._is_start) setMenuList()
  else setMenuList(d => !d.hideForStartNode)
  showRootInst(event)
})

eventEmitter.on('xnode:close-context-menu', () => {
  if (!rootInst.value) return
  hideRootInst()
})
</script>

<template>
  <div ref="rootInst" class="fixed bg-white w-320px py-1 text-14px"
    :style="{ border: '1px solid #dcdfe3', display: 'none', lineHeight: '30px' }">
    <div class="px-2 fx-l cursor-pointer hover:bg-[#2ca7f8]" v-for="(item, index) in menuList" :key="index"
      @click="item.handler">
      <component :is="item.icon" class="inline-block mr-2" />
      <n-text>{{ item.label }}</n-text>
    </div>
  </div>
</template>
