<script setup lang="ts">
import { eventEmitter } from '@bios/utils/event'
import { VIRTUAL_IN_PORT, VIRTUAL_OUT_PORT } from './utils'

// 此组件需要访问 xnode.data.{name, isStencil, isCollapsed, disabled}
const xnode = (inject('getNode') as () => XNode)()
const xdata = xnode.data as XNodeData

const store = inject('x6GraphStore') as X6GraphStore
const portArr = ref<[string | null, string | null][]>([])
const nodePorts: [string | null, string | null][] = []
onBeforeMount(() => {
  const input: string[] = []
  const output: string[] = []
  xnode.ports.items.forEach(v => {
    if (v.id === VIRTUAL_IN_PORT.id || v.id === VIRTUAL_OUT_PORT.id) return
    if (v.group === 'input') input.push(v.id!)
    else output.push(v.id!)
  })
  input.forEach((v, i) => nodePorts.push([v, output[i]]))
  if (output.length > input.length) {
    output.slice(input.length).forEach(v => nodePorts.push([null, v]))
  }
  portArr.value = nodePorts
})

const toggleNode = () => {
  if (xdata.isCollapsed) {
    portArr.value = nodePorts
    xnode.getPorts().forEach(v => {
      xnode.setPortProp(v.id!, 'group', v.group === 'leftCenter' ? 'input' : 'output')
      if (v.id === VIRTUAL_IN_PORT.id || v.id === VIRTUAL_OUT_PORT.id) return
      xnode.setPortProp(v.id!, 'attrs/text/text', v.id!)
      v.group === 'output' && xnode.setPortProp(v.id!, 'attrs/circle', { magnet: true })
    })
    store.updateNodeData(xnode, { isCollapsed: false })
  } else {
    portArr.value = []
    xnode.getPorts().forEach(v => {
      xnode.setPortProp(v.id!, 'group', v.group === 'input' ? 'leftCenter' : 'rightCenter')
      xnode.setPortProp(v.id!, 'attrs/text/text', '')
      xnode.setPortProp(v.id!, 'attrs/circle', { magnet: false })
    })
    store.updateNodeData(xnode, { isCollapsed: true })
  }
  resize()
}

// 节点大小自适应
const mainRef = ref<HTMLElement>()
const resize = xdata.isStencil ? (() => { }) : (async () => {

  await nextTick()
  // 防止节点无法缩小
  xnode.resize(10, 30)
  await nextTick()
  const ports = xnode.getPorts() || []
  ports.forEach(port => {
    if (port.id === VIRTUAL_IN_PORT.id || port.id === VIRTUAL_OUT_PORT.id) return
    xnode.setPortProp(port.id!, 'attrs/circle', {
      fill: '#fff',
      stroke: '#85A5FF',
    })
  })

  const size = xnode.data.size
  if (size) {
    const { width, height } = size
    xnode.resize(200, height)
  } else {
    const minW = mainRef.value!.offsetWidth
    const minH = mainRef.value!.offsetHeight
    const w = minW + 50
    const h = Math.max(minH + 10, 30)
    xnode.resize(w, h) // 10 为外层 div 的 padding
    xnode.data.size = { width: w, height: h }
  }
})
onMounted(resize)
watch(() => xdata.name, debounce(resize, 500))
const styles = computed(() => ({
  root: {
    width: "200px",
    border: xdata.disabled ? '1px solid red' : '1px solid #85a5ff',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: xdata.step?.is_merge ? '#7ccbff' : '#fff',
  },
}))
</script>

<template>
  <template v-if="xdata.isStencil">
    <div class="module-node" style="border: 1px solid #85a5ff; overflow: hidden;">
      <div ref="mainRef">
        <div class="fx-b gap-1">
          <div style="word-wrap: break-word" class="flex-grow fx-l gap-1">
            <div class="flex-grow">{{ xdata.name }}</div>
          </div>
        </div>
      </div>
    </div>
  </template>
  <template v-else>
    <div class="module-node" :style="styles.root">
      <div ref="mainRef" class="flex-shrink-0 flex-grow">
        <div class="fx-b gap-1">
          <div style="word-wrap: break-word" class="flex-grow fx-l gap-1">
            <div class="w-10px h-10px bg-black rounded-5px cursor-pointer" @click="toggleNode"></div>
            <div class="flex-grow">{{ xdata.step?.name ?? xdata.name }}</div>
          </div>
          <i-ci-settings width="20px" height="20px"
            @click="() => eventEmitter.emit('node:open-step-detail-modal', { node: xnode })" />
        </div>
        <template v-if="portArr.length > 0">
          <!-- 仅用作端口 label 的占位 -->
          <n-divider class="my-1!" />
          <div class="flex flex-col content-center text-transparent">
            <div class="fx-b gap-4 px-10px" v-for="(ports, index) in portArr" :key="index">
              <span>{{ ports[0] }}</span>
              <span>{{ ports[1] }}</span>
            </div>
          </div>
        </template>
      </div>
    </div>
  </template>
</template>

<style scoped>
.module-node {
  height: 100%;
  box-sizing: border-box;
  display: flex;
  padding: 5px;
  border-radius: 5px;
}
</style>
