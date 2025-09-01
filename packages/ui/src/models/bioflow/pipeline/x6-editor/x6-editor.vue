<script setup lang="ts">
import { EventEmitter } from '@bios/utils/event'

import './setup'
import X6Board from './x6-board.vue'
import { useX6Cache } from './composables'
import createX6PipelineStore from './store/pipeline'
import createX6GraphStore from './store/x6graph'

const props = defineProps<{
  scene: 'edit' | 'view' | 'run';
  steps: X6Step[];
  modules: BModule[];
  /** 每个 X6Editor 组件都需要分配一个唯一的 UID */
  uid: string;
  controlOptions?: Partial<X6ControlOption>
}>()

const controlOptions = Object.assign({
  disableOperationContainer: false,
  disableCache: false,
  disableStencil: false,
} as X6ControlOption, props.controlOptions)
provide("x6ControlOptions", controlOptions)

const eventEmitter = new EventEmitter()
const getEventEmitter = () => eventEmitter
provide("x6EventEmitter", eventEmitter)

const useX6GraphStore = createX6GraphStore(`${props.uid}-x6graph`)
provide("useX6GraphStore", useX6GraphStore)
const graphStore = useX6GraphStore()

const useX6PipelineStore = createX6PipelineStore(`${props.uid}-x6pipeline`)
provide("useX6PipelineStore", useX6PipelineStore)
const pipelineStore = useX6PipelineStore()

const showStencil = ref(false)
const init = ref<() => void>()
const { data, save, clear } = useX6Cache(props.uid, {
  getGraphInst: () => graphStore.graphInstRef,
  dumpSteps: () => pipelineStore.steps,
  onLoaded: ({ hasCached, loadGraph, loadSteps }) => {
    pipelineStore.init({ steps: loadSteps(props.steps), modules: props.modules })
    if (!controlOptions.disableStencil) {
      graphStore.init({ stencilData: pipelineStore.getStencilData() })
    }
    init.value = async () => {
      if (hasCached()) loadGraph()
      else {
        const graphData = await pipelineStore.getGraphData()
        graphStore.graphInstRef.fromJSON(graphData)
      }

      // 节点组件收不到事件收发器，这里直接绑定到节点的数据上
      graphStore.graphInstRef.getNodes().forEach(node => {
        node.data.$$getEventEmitter = getEventEmitter
      })

      graphStore.nodeInstDict = Object.fromEntries(graphStore.graphInstRef.getNodes().map(n => [n.id, n]))
      // DEV 移除没有对应节点的步骤
      pipelineStore.steps = pipelineStore.steps.filter(step => graphStore.nodeInstDict[step.name])
    }
  }
})
if (controlOptions.disableCache) data.value.enabled = false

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
defineExpose({ getData, getValidatedData })
</script>

<template>
  <div v-if="!controlOptions.disableOperationContainer" :id="`${uid}-OperationContainer`" class="fixed right-0 z-100">
  </div>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="init">
      <X6Board :uid="uid" :scene="scene" :stencil="showStencil" :init="init" :persist="save"
        :disable-stencil="controlOptions.disableStencil" />
    </template>
    <Teleport :to="`#${uid}-OperationContainer`" defer>
      <div class="fx-c sx-2 mr-2">
        <n-button v-if="!controlOptions.disableStencil" @click="showStencil = !showStencil">
          {{ showStencil ? '隐藏' : '显示' }}节点库
        </n-button>
        <n-popover v-if="!controlOptions.disableCache" placement="bottom">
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
