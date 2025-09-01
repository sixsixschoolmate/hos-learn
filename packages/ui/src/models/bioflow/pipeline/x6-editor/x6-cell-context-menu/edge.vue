<script setup lang="ts">
import { useInstRef } from '@bios/utils/vue'
import type { EventEmitter } from '@bios/utils/event'
import type { EdgeEmitterPayload } from '../utils/event'
import { unwrapX6Edge } from '../utils/x6-edge'

const eventEmitter = inject('x6EventEmitter') as EventEmitter
const useX6GraphStore = inject("useX6GraphStore") as UseX6GraphStoreFn
const controlOptions = inject('x6ControlOptions') as X6ControlOption
const graphStore = useX6GraphStore()

const payloadData = shallowRef<EdgeEmitterPayload>()
const edgeInfo = shallowRef<ReturnType<typeof unwrapX6Edge>>()

const edgeViewData = computed(() => {
  const d = edgeInfo.value!
  const sourceName = d.sourceStep?.name ?? d.sourceNodeData.name
  const sourceTags = [d.sourceOutput?.is_dir ? '目录路径' : '文件路径']
  const targetFlag = [d.targetParam.flag, d.targetParam.long_flag].filter(v => v).join('/')
  const targetDesc = d.targetParam.description ? `: ${d.targetParam.description}` : ''
  return [
    {
      name: "输出端口",
      key: 'output',
      tags: sourceTags,
      label: `${sourceName} (${d.sourceOutput?.name})`,
      value: d.sourceOutput?.value
    },
    {
      name: "输入端口",
      key: 'input',
      label: `${d.targetStep.name} (${d.targetParam.name})`,
      value: `${targetFlag}${targetDesc}`
    }
  ]
})

const adapterData = ref({ adapter_type: 1, adapter_code: '' })
const adapterTypeOptions = [
  { label: '简单映射', value: 1 },
  { label: '复杂映射', value: 2 },
]

const rootInst = useInstRef('rootInst', HTMLDivElement)
const hideRootInst = () => { rootInst.value!.style.display = 'none' }
const isModalShown = ref(false)

type MenuItem = {
  key: string
  text: string
  hidden?: boolean
  hideForStartNode?: boolean
  handler: () => void
}

const MENU_LIST: MenuItem[] = [
  {
    key: "adapter",
    text: '🛰️ 修改输出→输入路径映射',
    hideForStartNode: true, // 对开始节点不可见
    handler: () => {
      isModalShown.value = true
      hideRootInst()
    },
  },
  {
    key: "disable",
    text: '🔒 禁用 / 🔓 启用',
    hidden: true, // 在菜单中隐藏
    hideForStartNode: true,
    handler: () => {
      const { graph, edge } = payloadData.value || {}
      if (!graph || !edge) return
      const ed = edge.data as X6EdgeData
      graphStore.setEdgeDisabled(edge, !ed.disabled)
      hideRootInst()
    },
  },
  {
    key: "remove",
    text: '🚫 删除',
    hidden: controlOptions.graph?.disableRemoveCell,
    handler: () => {
      const { graph, edge } = payloadData.value || {}
      if (!graph || !edge) return
      graph.removeEdge(edge)
      hideRootInst()
    },
  }
]

const getMenuList = (f?: (d: MenuItem) => boolean) => {
  const items = MENU_LIST.filter(d => !d.hidden)
  return f ? items.filter(f) : items
}
const menuList = shallowRef(getMenuList())

const updateAdapterInfo = () => {
  isModalShown.value = false
  eventEmitter.emit("edge:update-dependency-adapter-info", {
    edge: payloadData.value?.edge,
    step: edgeInfo.value?.targetStep,
    dependency: { ...edgeInfo.value?.edgeData.dependency, ...adapterData.value },
  })
}

// 打开边的右键菜单
eventEmitter.on('xedge:open-context-menu', (payload: EdgeEmitterPayload) => {
  if (!rootInst.value) return

  payloadData.value = { ...payload }
  const { graph, event, edge } = payloadData.value

  edgeInfo.value = unwrapX6Edge(graph, edge)
  const { edgeData: { dependency }, sourceNodeData } = edgeInfo.value

  adapterData.value = {
    adapter_type: dependency.adapter_type || 1,
    adapter_code: dependency.adapter_code || '',
  }

  if (sourceNodeData.step?._is_start) {
    menuList.value = getMenuList(d => !d.hideForStartNode)
  } else {
    menuList.value = getMenuList()
  }

  rootInst.value.style.display = 'block'
  rootInst.value.style.left = `${event.clientX + 10}px`
  rootInst.value.style.top = `${event.clientY + 10}px`
})

// 关闭边的右键菜单
eventEmitter.on('xedge:close-context-menu', () => {
  if (!rootInst.value) return
  rootInst.value.style.display = 'none'
})
</script>

<template>
  <div ref="rootInst" class="fixed bg-white w-250px py-1 text-14px"
    :style="{ border: '1px solid #dcdfe3', display: 'none', lineHeight: '30px' }">
    <div class="px-6 cursor-pointer hover:bg-[#2ca7f8]" v-for="(item, index) in menuList" :key="index"
      @click="item.handler">
      {{ item.text }}
    </div>
  </div>
  <n-modal v-if="edgeInfo" class="w-600px" v-model:show="isModalShown">
    <n-card title="修改输出→输入路径映射" style="width: calc(100vw - 200px);" closable @close="isModalShown = false">
      <div class="sy-2">
        <template v-for="vd in edgeViewData">
          <div class="fx-l items-start sx-2">
            <span>{{ vd.name }}:</span>
            <div class="fy-l">
              <div class="sx-2">
                <n-tag type="primary">{{ vd.label }}</n-tag>
                <template v-if="vd.tags">
                  <n-tag v-for="tag in vd.tags">{{ tag }}</n-tag>
                </template>
              </div>
              <pre class="inline m-0">{{ vd.value }}</pre>
            </div>
          </div>
        </template>
        <n-form-item label="选择映射类型">
          <n-select v-model:value="adapterData.adapter_type" :options="adapterTypeOptions" disabled placeholder="" />
        </n-form-item>
        <n-form-item label="输入映射代码">
          <n-input type="textarea" v-model:value="adapterData.adapter_code" :rows="10" placeholder="" />
        </n-form-item>
        <div class="w-full fx-c">
          <n-button type="primary" @click="updateAdapterInfo">确认</n-button>
        </div>
      </div>
    </n-card>
  </n-modal>
</template>
