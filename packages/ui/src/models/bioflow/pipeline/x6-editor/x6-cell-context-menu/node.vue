<script setup lang="ts">
import type { EventEmitter } from '@bios/utils/event'
import type { NodeEmitterPayload } from '../utils/event'
import { SETTINGS } from '../utils/theme'

const eventEmitter = inject('x6EventEmitter') as EventEmitter

const xgraph = shallowRef<X6Graph>()
const xnode = shallowRef<X6Node>()
const xnodeData = computed(() => xnode.value?.data as X6NodeData)
const useX6GraphStore = inject("useX6GraphStore") as UseX6GraphStoreFn
const graphStore = useX6GraphStore()

const addNodeToQueue = (queue: X6Node[], node: X6Node) => {
  queue.unshift(node)
  node.data.children.forEach((id: string) => {
    const child = xgraph.value!.getCellById(id) as X6Node
    child && addNodeToQueue(queue, child)
  })
}

const contextMap = {
  disable: {
    text: '🔒 禁用 / 🔓 启用',
    handler: () => {
      if (!xgraph.value || !xnode.value) return
      graphStore.setNodeDisabled(xnode.value, !xnodeData.value.disabled)
    },
  },
  multiDisable: {
    text: '🔒 批量禁用',
    handler: () => {
      if (!xgraph.value || !xnode.value) return
      const queue: X6Node[] = []
      addNodeToQueue(queue, xnode.value)
      queue.forEach(node => graphStore.setNodeDisabled(node, true))
    },
  },
  delete: {
    text: '🗑️ 删除',
    handler: () => {
      if (!xgraph.value || !xnode.value) return
      xgraph.value.removeNode(xnode.value.id)
    },
  },
}

const nodeMenu = ref<HTMLElement>()

const contextmenu = ref<Array<keyof typeof contextMap>>(['delete'])
const nodeContextMenu = computed(() =>
  contextmenu.value.map(key => ({
    ...contextMap[key],
    handler: () => {
      contextMap[key].handler()
      nodeMenu.value!.style.display = 'none'
    },
  }))
)

eventEmitter.on('xnode:open-context-menu', (payload: NodeEmitterPayload) => {
  if (!nodeMenu.value) return
  const { event, scene } = payload
  xgraph.value = payload.graph
  xnode.value = payload.node

  if (SETTINGS[scene]?.nodeContextMenu) {
    contextmenu.value = SETTINGS[scene].nodeContextMenu as any
  }

  nodeMenu.value.style.display = 'block'
  nodeMenu.value.style.left = `${event.clientX + 10}px`
  nodeMenu.value.style.top = `${event.clientY + 10}px`
})

eventEmitter.on('xnode:close-context-menu', () => {
  if (!nodeMenu.value) return
  nodeMenu.value.style.display = 'none'
})
</script>

<template>
  <div ref="nodeMenu" class="fixed bg-white w-250px py-1 text-14px"
    :style="{ border: '1px solid #dcdfe3', display: 'none', lineHeight: '30px' }">
    <div class="px-6 cursor-pointer hover:bg-[#2ca7f8]" v-for="(item, index) in nodeContextMenu" :key="index"
      @click="item.handler">
      {{ item.text }}
    </div>
  </div>
</template>
