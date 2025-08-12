<script setup lang="ts">
import { eventEmitter } from '@bios/utils/event'
import { SETTINGS } from './utils'
import type { EdgeEmitterPayload } from './types'

let graph: XGraph | undefined = undefined
let edge: XEdge | undefined = undefined

const edgeContextMap = {
  depreplacers: {
    text: '🔗 依赖',
    handler: () => (showModal.value = true),
  },
  disable: {
    text: '🔒 禁用 / 🔓 启用',
    handler: () => {
      if (!graph || !edge) return
      const ed = edge.data as XEdgeData
      store.setEdgeDisabled(edge, !ed.disabled)
    },
  },
  delete: {
    text: '🗑️ 删除',
    handler: () => {
      if (!graph || !edge) return
      graph.removeEdge(edge)
    },
  },
}

const store = inject('x6GraphStore') as X6GraphStore
const edgeMenu = ref<HTMLElement>()
const showModal = ref(false)
const step = ref<BPipelineStep>()
const isFeed = ref(false)
const inputParam = ref('')
const outputKey = ref('')
const depreplacer = ref('')

const contextmenu = ref<Array<keyof typeof edgeContextMap>>(['depreplacers', 'delete'])
const edgeContextMenu = computed(() =>
  contextmenu.value.map(key => ({
    ...edgeContextMap[key],
    handler: () => {
      edgeContextMap[key].handler()
      edgeMenu.value!.style.display = 'none'
    },
  }))
)

const updateDepreplacer = debounce(() => {
  if (!edge) return
  // edge.setData2({ depreplacer: depreplacer.value })
  // store.updateEdgeData(edge, { depreplacer: depreplacer.value })
}, 500)

// 打开边的右键菜单
eventEmitter.on('xedge:open-context-menu', (payload: EdgeEmitterPayload) => {
  if (!edgeMenu.value) return
  graph = payload.graph
  edge = payload.edge
  const { event, scene } = payload
  if (SETTINGS[scene]?.edgeContextMenu) contextmenu.value = SETTINGS[scene].edgeContextMenu as any

  depreplacer.value = edge!.data?.depreplacer
  const sourceName = graph!.getCellById((edge!.source as any).cell)!.data.name
  const targetName = graph!.getCellById((edge!.target as any).cell)!.data.name
  inputParam.value = (edge!.target as any).port
  isFeed.value = (edge!.source as any).cell === 'START'
  if (isFeed.value) contextmenu.value = contextmenu.value.filter(v => v !== 'depreplacers')
  outputKey.value = `${sourceName}.${(edge!.source as any).port}`
  step.value = store.pipe.pipeline.steps.find(v => v.name === targetName)

  edgeMenu.value.style.display = 'block'
  edgeMenu.value.style.left = `${event.clientX + 10}px`
  edgeMenu.value.style.top = `${event.clientY + 10}px`
})

// 关闭边的右键菜单
eventEmitter.on('xedge:close-context-menu', () => {
  if (!edgeMenu.value) return
  edgeMenu.value.style.display = 'none'
})
</script>

<template>
  <div ref="edgeMenu" class="fixed bg-white w-250px py-1 text-14px"
    :style="{ border: '1px solid #dcdfe3', display: 'none', lineHeight: '30px' }">
    <div class="px-6 cursor-pointer hover:bg-[#2ca7f8]" v-for="(item, index) in edgeContextMenu" :key="index"
      @click="item.handler">
      {{ item.text }}
    </div>
  </div>
  <n-modal class="w-600px" v-model:show="showModal">
    <n-card v-if="step" :title="`${outputKey} --> ${step.name}.${inputParam}`">
      <n-input v-model:value="depreplacer" @update:value="updateDepreplacer" />
      <n-button class="ml-4" @click="showModal = false">关闭</n-button>
    </n-card>
  </n-modal>
</template>
