<script setup lang="ts">
import { EventEmitter } from '@bios/utils/event'

import './setup'
import X6Board from './x6-board.vue'
import { useX6Cache } from './composables'
import createX6PipelineStore from './store/pipeline'
import createX6GraphStore from './store/x6graph'
import { setAdapterMark } from './utils/x6-edge'

const props = defineProps<{
  steps: X6Step[];
  modules?: BModule[];
  /** 每个 X6Editor 组件都需要分配一个唯一的 guid */
  guid: string;
  controlOptions?: Partial<X6ControlOption>
}>()

const enableStencil = !props.controlOptions?.disableStencil
provide("x6ControlOptions", props.controlOptions ?? {})

const eventEmitter = new EventEmitter()
const getEventEmitter = () => eventEmitter
provide("x6EventEmitter", eventEmitter)

const useX6GraphStore = createX6GraphStore(`${props.guid}-x6graph`)
provide("useX6GraphStore", useX6GraphStore)
const graphStore = useX6GraphStore()

const useX6PipelineStore = createX6PipelineStore(`${props.guid}-x6pipeline`)
provide("useX6PipelineStore", useX6PipelineStore)
const pipelineStore = useX6PipelineStore()

const showStencil = ref(false)
const init = ref<() => void>()
const { data, save, clear } = useX6Cache(props.guid, {
  getGraphInst: () => graphStore.graphInstRef,
  dumpSteps: () => pipelineStore.steps,
  onLoaded: ({ hasCached, loadGraph, loadSteps }) => {
    pipelineStore.init({ steps: loadSteps(props.steps), modules: props.modules })
    const stencilData = enableStencil ? pipelineStore.getStencilData() : undefined
    graphStore.init({ getEventEmitter, stencilData })
    init.value = async () => {
      if (hasCached()) loadGraph()
      else {
        const graphData = await pipelineStore.getGraphData()
        graphStore.graphInstRef.fromJSON(graphData)
      }

      graphStore.nodeInstDict = Object.fromEntries(graphStore.graphInstRef.getNodes().map(n => [n.id, n]))

      // 初始化时可能存在没有对应node的step
      const cd = { from: pipelineStore.steps.length, to: 0 }
      const stepNodeMap = Object.fromEntries(graphStore.graphInstRef.getNodes().map(n => [(n.data as X6NodeData).step!.uuid, n]))
      pipelineStore.steps = pipelineStore.steps.filter(step => stepNodeMap[step.uuid])
      cd.to = pipelineStore.steps.length
      if (cd.from !== cd.to) { console.log("初始化时移除了 " + (cd.from - cd.to) + " 个步骤") }

      // 节点组件收不到事件收发器，这里直接绑定到节点的数据上
      graphStore.graphInstRef.getNodes().forEach(node => {
        node.data.$$getEventEmitter = getEventEmitter
      })

      // 存在有效的 adapter code 时，给边添加标记
      graphStore.graphInstRef.getEdges().forEach(edge => {
        const code = (edge.data as X6EdgeData).dependency.adapter_code
        setAdapterMark(edge, !!code && code.length > 0)
      })
    }
  }
})
if (props.controlOptions?.disableLocalCache) data.value.enabled = false

const onEnableCache = () => BIOS.reload(1)
const onResetCache = () => { clear(); BIOS.reload(1) }

const getData = () => {
  let steps = cloneDeep(pipelineStore.steps)
  const startStepIndex = steps.findIndex(d => d._is_start)!
  const startStep = steps.splice(startStepIndex, 1)[0]

  const feedData: X6FeedInfoSet = {}

  // 将连接到开始节点的依赖同步到开始步骤的feeds中
  steps.forEach(step => {
    const feeds = step.dependencies.filter(dep => dep.prev._is_start).map(dep => ({
      source: dep.outkey.name,
      param: dep.inkey,
      required: dep.inkey.required,
    }))
    step.feeds = feeds
    step.dependencies = step.dependencies.filter(dep => !dep.prev._is_start)
    // 统计 feed 的分布情况
    feeds.forEach(feed => {
      if (!feedData[feed.source]) { feedData[feed.source] = [] }
      feedData[feed.source].push({ step, param: feed.param })
    })
  })

  const mdict: X6FeedInfoSet = {}
  const rdict: X6FeedInfoSet = {}

  Object.entries(feedData).forEach(([feed, items]) => items.forEach(({ step, param }) => {
    if (step.is_merge) {
      if (!mdict[feed]) { mdict[feed] = [] }
      mdict[feed].push({ step, param })
    }
    else {
      if (!rdict[feed]) { rdict[feed] = [] }
      rdict[feed].push({ step, param })
    }
  }))

  const feedInfoData: X6FeedInfoData = { merge: mdict, repeat: rdict }

  return {
    /** 与 API 交互的标准步骤 */
    steps,
    /** 适用于 x6 graph 的起始步骤 */
    startStep,
    /** 适用于 x6 graph 的步骤 */
    graphSteps: pipelineStore.steps,
    /** feed 在各个步骤中的分布情况 */
    feedInfoData
  }
}

const redraw = () => graphStore.redraw()
const getValidatedData = async () => {
  save("validated")
  // 移除开始节点，将连接到开始节点的依赖同步到开始步骤的feeds中
  const steps = cloneDeep(pipelineStore.steps.filter(d => !d._is_start))
  steps.forEach(step => {
    step.feeds = step.dependencies.filter(dep => dep.prev._is_start).map(dep => ({
      source: dep.outkey.name,
      param: dep.inkey,
      required: dep.inkey.required,
    }))
    step.dependencies = step.dependencies.filter(dep => !dep.prev._is_start)
  })
  return { steps }
}
defineExpose({ redraw, getData, getValidatedData })
</script>

<template>
  <div v-if="!controlOptions?.disableOperationContainer" :id="`${guid}-OperationContainer`" class="fixed right-0 z-100">
  </div>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="init">
      <X6Board :guid="guid" :stencil="showStencil" :init="init" :persist="save" :disable-stencil="!enableStencil" />
    </template>
    <Teleport :to="`#${guid}-OperationContainer`" defer>
      <div class="fx-c sx-2 mr-2">
        <n-button v-if="enableStencil" @click="showStencil = !showStencil">
          {{ showStencil ? '隐藏' : '显示' }}节点库
        </n-button>
        <n-popover v-if="!controlOptions?.disableLocalCache" placement="bottom">
          <template #trigger>
            <n-button type="warning" class="mr-2">
              <i-octicon-cache-24 class="mr-1" />
              缓存选项
            </n-button>
          </template>
          <div class="p-2 fy-l sy-2">
            <n-checkbox size="large" v-model:checked="data.enabled" @update:checked="onEnableCache">
              <span>启用本地缓存</span>
            </n-checkbox>
            <template v-if="data.enabled">
              <n-button text size="large" @click="onResetCache">
                <i-ep-warn-triangle-filled class="mr-2" />
                <span>重置缓存, 恢复至默认状态</span>
              </n-button>
            </template>
          </div>
        </n-popover>
      </div>
    </Teleport>
  </div>
</template>
