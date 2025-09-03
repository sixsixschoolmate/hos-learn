<script setup lang="ts">
import type { EventEmitter } from '@bios/utils/event'
import type { NodeEmitterPayload } from '../utils/event'
import { deleteSubTree, useMenuList, IDelete, IDeleteTree } from './utils'

const eventEmitter = inject('x6EventEmitter') as EventEmitter

const xgraph = shallowRef<X6Graph>()
const xnode = shallowRef<X6Node>()
const xnodeData = computed(() => xnode.value?.data as X6NodeData)
const useX6GraphStore = inject("useX6GraphStore") as UseX6GraphStoreFn
const controlOptions = inject('x6ControlOptions') as X6ControlOption
const graphStore = useX6GraphStore()

const addNodeToQueue = (queue: X6Node[], node: X6Node) => {
  queue.unshift(node);
  (node.data as X6NodeData).children!.forEach((id: string) => {
    const child = xgraph.value!.getCellById(id) as X6Node
    child && addNodeToQueue(queue, child)
  })
}

const { menuList, rootInst, setMenuList, hideRootInst, showRootInst } = useMenuList([
  {
    label: '🔒 禁用 / 🔓 启用',
    hidden: true,
    hideForStartNode: true,
    handler: () => {
      if (!xgraph.value || !xnode.value) return
      graphStore.setNodeDisabled(xnode.value, !xnodeData.value.disabled)
    }
  },
  {
    label: '🔒 批量禁用',
    hidden: true,
    hideForStartNode: true,
    handler: () => {
      if (!xgraph.value || !xnode.value) return
      const queue: X6Node[] = []
      addNodeToQueue(queue, xnode.value)
      queue.forEach(node => graphStore.setNodeDisabled(node, true))
    }
  },
  {
    label: '删除',
    icon: IDelete,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => {
      if (!xgraph.value || !xnode.value) return
      xgraph.value.removeNode(xnode.value.id)
    }
  },
  {
    label: '删除以此节点为根的子树',
    icon: IDeleteTree,
    hidden: controlOptions.disableRemoveNode,
    hideForStartNode: true,
    handler: () => {
      if (!xgraph.value || !xnode.value) return
      deleteSubTree(xgraph.value, xnode.value)
    }
  },
])

eventEmitter.on('xnode:open-context-menu', (payload: NodeEmitterPayload) => {
  if (!rootInst.value) return
  const { event } = payload
  xgraph.value = payload.graph
  xnode.value = payload.node
  if (!xnode.value.data.step?._is_start) setMenuList()
  else setMenuList(d => !d.hideForStartNode)
  showRootInst(event)
})

eventEmitter.on('xnode:close-context-menu', () => {
  if (!rootInst.value) return
  hideRootInst()
})
</script>

<template>
  <div ref="rootInst" class="fixed bg-white w-250px py-1 text-14px"
    :style="{ border: '1px solid #dcdfe3', display: 'none', lineHeight: '30px' }">
    <div class="px-2 fx-l cursor-pointer hover:bg-[#2ca7f8]" v-for="(item, index) in menuList" :key="index"
      @click="item.handler">
      <component :is="item.icon" class="inline-block mr-2" />
      <n-text>{{ item.label }}</n-text>
    </div>
  </div>
</template>
